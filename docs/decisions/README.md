# Engineering decisions

Record a decision here when its consequences or alternatives matter for future changes.
Include the context, choice, cost and reason to reconsider. Link longer records from this page.

## Validate the same build before and after merge

The original Pages workflow ran the tests and production build after a push to `main`.
A broken change could reach the branch before the first automated check.

Use [one command](../../package.json) locally and in the [Pages workflow](../../.github/workflows/pages.yml).
Pull requests run the checks with read access. A separate job has permission to publish the checked files.

This adds a production build to each pull request. It keeps the Pages path and checks consistent.
Review the split if the build becomes too slow or another deployment target needs different settings.
