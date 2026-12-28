# Making a release

A release is a `v<version>` tag, a GitHub release with notes from
[CHANGELOG.md](../CHANGELOG.md), and a Docker image tagged with the same version.

1. In a pull request, set the new version with `npm version <version> --no-git-tag-version`
   and rename `## Unreleased` in `CHANGELOG.md` to `## <version>`.
2. Merge it, and wait for **Build and publish Docker image** to finish on `main`.
3. Open **Actions → Release → Run workflow**, keep the branch on `main`, and run it.

The workflow runs every check first. It stops if the version has no notes or was
already released. If it stops at the Docker step, the image for that commit is not
ready yet: run it again later.

Choose the version by what changed: the last number for fixes, the middle one for
new features, and the first one when something people rely on stops working the same way.

Do not call a release validated or stable in its notes until it meets
[these requirements](stable-release.md).

## Docker Hub page

The text on [Docker Hub](https://hub.docker.com/r/mitarthpathak/yap-render) comes from
[docker-hub.md](docker-hub.md). Edit it there: the **Update Docker Hub page** workflow
copies it over after a merge to `main`, replacing anything typed on Docker Hub itself.

That workflow needs the `DOCKERHUB_TOKEN` secret to be a Docker Hub access token with
the **Read, Write & Delete** scope. A token that can only push images fails with
"Forbidden".
