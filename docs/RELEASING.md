# Releasing

## Versioning

This project follows [semver](https://semver.org/).

Major and minor versions follow the versioning in the Echoes Design System. Patches may diverge.

For more details, refer to the [internal versioning strategy](https://docs.google.com/document/d/1JkzJVFBN3MPl-uBDgddICfdFf4kXPaRBa6XqaJV0F5U) (Sonar employees only)

## Release Process for Major and Minor Versions

- Create a new branch for the release and maintenance following the name convention `branch-x.y`

- Trigger the release workflow
  - Go to the [Release action tab](https://github.com/SonarSource/echoes-react/actions/workflows/release.yml)
  - open the `run workflow` dropdown
  - fill the version field (including build number)
    - find it in the `repox-main` Github check, where it says `Latest promoted build of '6.3.0-8276' from branch 'main'`
  - Click _Run workflow_
  - Wait for the workflow to finish (~5 minutes)

- [Find the new release](https://github.com/SonarSource/echoes-react/releases) with the title matching your build number and edit it:
  - Update Release title: `@sonarsource/echoes-react - x.y.z`
  - /!\ Don't click _Publish release_ /!\ if you see that you are going too fast, wait for the release workflow to finish
  - Click _Update release_

- Find the relevant Jira release from the releases page and after ensuring the correct tickets are in there, release it, generating release notes in Jira at the same time.

- On the `main` branch, bump the [package version](https://github.com/SonarSource/echoes-react/blob/main/package.json#L3) for the next development iteration with `yarn version major|minor` and commit with message `Prepare for version x.y`.

## Release Process for Patch Versions

- Check out the version branch `branch-x.y` (create it if it doesn't exist yet)

- Bump the [package version](https://github.com/SonarSource/echoes-react/blob/main/package.json#L3) with `yarn version patch` and commit with message `Prepare for version x.y.z`.

- Cherry-pick the commits from the `main` branch that need to be in this patch release

- Create a PR on the version branch with the changes

- [Create a new version in the Echoes Design System project](https://sonarsource.atlassian.net/projects/ECHOES?selectedItem=com.atlassian.jira.jira-projects-plugin%3Arelease-page) like [this one](https://sonarsource.atlassian.net/projects/ECHOES/versions/15545)

- Tag the relevant tickets with this new version

- Once the PR is merged, follow the same procedure as for Major/Minor versions, skipping the version bump at the end

### Backports to older release lines

When backporting a patch to an older release line, set `publishConfig.tag` in that maintenance branch's `package.json` to `maintenance-x.y` (for example, `maintenance-5.1` on `branch-5.1`). This publishes the patch under that npm dist-tag without moving `latest`. Leave `publishConfig.tag` unset on the current release line.

Build the maintenance branch after changing the tag, then run the Release workflow with the new build number. Re-running a release for an older build reuses its original package, without the tag change.
