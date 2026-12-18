# MCI Workspace Storage

This directory is the repository-backed storage drive for My Context Intelligence.

- `manifest.json` is created by the Worker when the first item is saved.
- `files/<item-id>/<filename>` stores uploaded binary files.
- Notes and folder metadata are stored in the manifest.
- This repository is public: all committed workspace data is publicly readable.

Do not place secrets, credentials, personal identifiers, or confidential files here.
