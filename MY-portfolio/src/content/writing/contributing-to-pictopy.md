---
title: "Making Error Handling and Image Formats More Reliable in PictoPy"
description: "Notes from two pull requests in AOSSIE-Org/PictoPy: returning HTTP 404 instead of 500 on missing album images, and adding HEIC, HEIF, and AVIF decoding support."
author: "Vijay Fulwariya"
publishedAt: 2026-12-15
category: "Open Source Engineering"
tags:
  - pictopy
  - open-source
  - python
  - fastapi
coverImage: "/images/writing/pictopy-cover.png"
coverAlt: "Minimal flat editorial illustration on warm off-white paper showing three overlapping landscape photo thumbnails, an abstract code-review diff card, and a branch-and-merge symbol in charcoal outlines with muted lavender, soft blue, and sage accents."
featured: false
draft: false
---

If a client sends a `DELETE` request to remove a photo from an album and that photo is not in the album, the API should return `404 Not Found`. In PictoPy, it used to return `500 Internal Server Error`.

The database layer already knew the image was missing and raised a `ValueError` explaining why. The bug sat one layer up, in the FastAPI route handler, where a broad `except Exception` block caught that `ValueError` and turned an ordinary client-side lookup failure into a server crash response.

That small mismatch between what the database layer signaled and what the HTTP layer returned is a good example of what backend maintenance looks like in practice. In [PictoPy](https://github.com/AOSSIE-Org/PictoPy), I worked on both that status-code fix and a broader change to support modern mobile image formats across the scanning and inference pipeline.

## What PictoPy is

[PictoPy](https://github.com/AOSSIE-Org/PictoPy) is an open-source, privacy-first desktop photo manager maintained under [AOSSIE](https://github.com/AOSSIE-Org). It pairs a Python FastAPI backend with a desktop frontend and runs local pipelines for thumbnail generation, album management, object classification, and face clustering.

Because it indexes local photo folders on a user's machine, both HTTP API behavior and image-decoding compatibility show up directly in day-to-day use.

## Returning HTTP 404 when an image is not in an album

In `backend/app/database/albums.py`, `db_remove_image_from_album` raises `ValueError("Image not found in the specified album")` when the requested `image_id` is not linked to `album_id`.

However, the route handler `remove_image_from_album` in `backend/app/routes/albums.py` (for `DELETE /albums/{album_id}/images/{image_id}`) only wrapped the call in `except Exception as e:`, returning `HTTP 500` for every exception type.

In [PR #1561](https://github.com/AOSSIE-Org/PictoPy/pull/1561) (merged September 27, 2026, fixing [#1560](https://github.com/AOSSIE-Org/PictoPy/issues/1560)), I added a specific `except ValueError as e:` handler before the catch-all `except Exception`:

```python
except ValueError as e:
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=ErrorResponse(
            success=False, error="Image Not Found in Album", message=str(e)
        ).model_dump(),
    )
except Exception as e:
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        ...
    )
```

I also added `test_remove_image_not_in_album_returns_404` in `backend/tests/test_albums.py` to mock `db_remove_image_from_album` raising `ValueError` and assert that the endpoint returns status `404` with `"Image Not Found in Album"`. The `backend/tests/test_albums.py` suite passed (26 passed).

Catch-all `except Exception` blocks are convenient when writing an initial route, but they flatten expected domain errors into unexpected server faults. Putting narrower exception handlers ahead of the fallback keeps the API contract clear for callers and easier to debug when a real `500` happens.

## Supporting HEIC, HEIF, and AVIF across the pipeline

A second contribution, [PR #1577](https://github.com/AOSSIE-Org/PictoPy/pull/1577) (currently **open and in review**, linked to [#1576](https://github.com/AOSSIE-Org/PictoPy/issues/1576)), addresses a different reliability gap: photos exported from iPhones, iPads, or modern web tools often use `.heic`, `.heif`, or `.avif`, which PictoPy previously skipped or could not decode consistently.

Adding format support turned out to touch four separate layers rather than just a file-extension list:

1. **Decoder registration:** Added `pillow-heif` and `pillow-avif-plugin` to `backend/requirements.txt` and registered the openers in `backend/main.py` and `backend/app/utils/images.py`.
2. **Configuration and file selection:** Added `.heic`, `.heif`, and `.avif` to `SUPPORTED_IMAGE_EXTENSIONS` in `backend/app/config/settings.py` and expanded the file-dialog extension filters in `frontend/src/hooks/selectFile.ts`.
3. **Thumbnail color-mode normalization:** HEIC images can carry 10-bit HDR or non-RGB color modes that fail when saved directly as JPEG thumbnails. Normalizing `img.convert("RGB")` before writing thumbnails prevents runtime errors during indexing.
4. **Bridging Pillow to OpenCV:** PictoPy's AI pipelines (`FaceDetector.py`, `ObjectClassifier.py`, and `face_clusters.py`) previously loaded images with `cv2.imread(image_path)`, which does not natively decode HEIC/HEIF/AVIF. I added an `image_util_load_cv2_image()` helper that decodes via Pillow (respecting EXIF orientation) and converts to an OpenCV BGR array.

In local testing for the PR, `pytest backend/tests/test_image_formats.py` passed (17/17), the full backend test suite (`pytest backend/tests/`) passed (1,077 passed), and `npm test` in the frontend passed (385 passed). Because PR #1577 is still in review, it may still change before merge, and adding `pillow-heif` and `pillow-avif-plugin` introduces two extra native/Python dependencies to maintain.

## What these changes highlight

Both contributions point to a simple pattern in application code:

- **Boundaries need explicit contracts.** In PR #1561, the database layer already distinguished a missing record from an unexpected failure, but the route layer erased that distinction until an explicit `ValueError` handler restored it.
- **Format assumptions leak across layers.** In PR #1577, supporting a new image extension meant checking every place an image path is filtered, thumbnailed, and passed to `cv2.imread`, not just adding a string to a set.

Next, I would like to look deeper into how desktop apps like PictoPy package native image-decoding libraries cleanly across Windows, macOS, and Linux builds.

## References

- [AOSSIE-Org/PictoPy repository](https://github.com/AOSSIE-Org/PictoPy)
- [PR #1561: fix(backend): return HTTP 404 when image is not in album](https://github.com/AOSSIE-Org/PictoPy/pull/1561) (fixes [#1560](https://github.com/AOSSIE-Org/PictoPy/issues/1560))
- [PR #1577: feat: add support for HEIC, HEIF, and AVIF image formats](https://github.com/AOSSIE-Org/PictoPy/pull/1577) (open / in review, fixes [#1576](https://github.com/AOSSIE-Org/PictoPy/issues/1576))
