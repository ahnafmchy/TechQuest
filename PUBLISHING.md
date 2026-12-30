# Publish TechQuest

Use this guide to publish TechQuest for the first time or prepare the next release. The [README](README.md) helps learners choose a version. The [learner handbook](HANDBOOK.md) covers the app and local workshops.

**Already maintaining the repository?** Start with [the checks](#1-prepare-a-clean-copy), follow the [existing repository steps](#existing-repository), then [package the downloads](#4-package-and-publish-the-downloads). Keep the existing Pages source if it already works.

| Destination | Contents | What to check |
| --- | --- | --- |
| Repository | The contents of this directory on `main` | README, artwork, source, tests and guides appear at the right level. |
| GitHub Pages | `main` → `/docs` | Opening the site launches the app directly. |
| Releases | A new tag on the tested commit | `TechQuest.html` opens offline. `TechQuest-Complete.zip` adds workshops and source. |

## 1. Prepare a clean copy

1. Start from a clean checkout or extract a working copy of `TechQuest-Complete.zip`. Keep the original downloads and all new release assets outside the repository.
2. Open the extracted folder containing this file. Check that `README.md`, `src`, `docs`, `dist` and `build.py` are beside it. Open `docs/index.html` in a browser and try **Start here**.
3. Inspect the public author credit in `CREDITS.json`, the README links, screenshots and commit email. For a fork, update the repository and Pages URLs in the README and release notes. Keep attribution and any applicable license terms intact.
4. Keep all study backups, reports, conversation exports, private handoff files, secrets and customer records outside the project. The ignored patterns only catch common names. Inspect the full change list before every commit.
5. For a release check, run `python3 -B verify.py` from this folder with Python 3.10+ and Node.js 18+. On Windows, use `py -3` in place of `python3` throughout the guide. The command rebuilds the two HTML copies and runs the regression tests. Learners can open the prebuilt app without either runtime.

## 2. Publish the repository

### With GitHub Desktop on macOS or Windows

1. Sign in to [GitHub](https://github.com/) and [GitHub Desktop](https://desktop.github.com/). Check whether you already own a repository called `TechQuest`. For an existing project, use the update steps below.
2. In the Git settings, choose a commit name and email you are comfortable making public. A GitHub-provided private email is available under [email settings](https://github.com/settings/emails).
3. Select **File → New Repository**. Name it `TechQuest`. Choose a parent folder separate from the extracted ZIP. Leave the initial README unchecked and license and Git ignore templates unset. Click **Create repository**.
4. Open the new repository folder. Copy the **contents** of the extracted project, including dotfiles, into it. Keep its own `.git` directory. Show hidden files with **Command + Shift + .** on Mac or **View → Show → Hidden items** in Windows File Explorer.
5. Confirm the root now contains `README.md` and `docs/index.html`, with no second TechQuest folder. Check `docs/.nojekyll`, `.gitignore` and `.gitattributes`. On the Changes tab, inspect all pending paths.
6. Confirm the branch is `main`, or substitute the actual default branch throughout this guide. Commit the files with the summary “Add TechQuest 5 with guided practice and mobile support labs”.
7. Click **Publish repository**. Check the owner and repository name. For a public project clear **Keep this code private**. Confirm and use **View on GitHub**. Check the README renders with its images.

### With the GitHub website, including on Linux

1. For a new repository, open [Create repository](https://github.com/new), select your account, set the name `TechQuest` and choose Public. Leave initialization options off. Create the repository.
2. Choose **uploading an existing file**. Drag in the root files and the `docs` and `dist` folders from the extracted project. Inspect the paths and commit the first batch.
3. Use **Add file → Upload files** for the `assets` and `curriculum` directories. Commit. Repeat for `src` and `tests`, then for `workshops`. Drag each folder as a folder, keeping the files inside. GitHub's web uploader limits each upload to 100 files. Use smaller groups if the project grows.
4. Check hidden files. If needed, use **Add file → Create new file** for missing text files and copy their exact contents. The `docs/.nojekyll` marker can contain a single blank line. Merge any proposed changes into the publishing branch before continuing.

### Existing repository

1. Clone the project or pull the latest changes. Create a branch such as `release-5-0-1`. Keep the existing history, license files, domain settings and unrelated changes.
2. Review the edits and run `python3 -B verify.py`. Include both generated HTML files if the app changed. Keep the image filenames and capitalization consistent with the README. Use a fictional profile for screenshots.
3. Push the branch, open a pull request and merge after review. Check that the deployment uses the intended commit. Pull the merged branch into a clean checkout before packaging.
4. Leave published tags and assets in place. For example, the original v5.0.0 links keep working because the shorter filenames start with v5.0.1. For future releases, choose a new tag and keep the asset names stable.

## 3. Enable GitHub Pages

1. Go to the repository in GitHub and open **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch** as the source.
3. Pick **main** and **/docs**, then select **Save**. The ready-to-run file is at the top of that directory. Leave the `.nojekyll` marker there.
4. Check the **Actions** tab for the Pages deployment. When it succeeds, return to **Settings → Pages** and choose **Visit site**. The usual project address is `https://OWNER.github.io/TechQuest/`. Use the actual displayed address if it differs.
5. In a private window, load the site, choose a temporary nickname and open **Mobile academy → Practice tickets**. Reload. A saved test profile should get the returning greeting if storage is enabled.
6. Return to the repository’s main page. Use the **About** gear to add the working site URL, a short description and topics. Under **Settings → General → Social preview**, upload `docs/screenshots/Cover.jpg`.

GitHub Pages serves the files over the web. Each visitor keeps a local browser profile. Never treat any Pages file as private. The app needs no backend, API token, custom domain or package install. Opening the URL requires a network connection. Use the standalone download for dependable offline access.

## 4. Package and publish the downloads

### Build the two files

Use a clean checkout of the commit you intend to tag. Run `python3 -B verify.py` and `git status --short`. If the tree changed, review the differences and commit any intended changes before continuing. Use a fresh output folder outside the repository so an earlier release stays intact.

From the repository root, use Git and Python to package the committed files. Replace `v5.0.1` in both examples with your new tag when preparing a later release.

```sh
mkdir ../v5.0.1
python3 -c "import shutil; shutil.copyfile('dist/index.html', '../v5.0.1/TechQuest.html')"
git archive --format=zip --prefix=TechQuest/ --output=../v5.0.1/TechQuest-Complete.zip HEAD
```

Open the ZIP and check for `TechQuest/dist/index.html`, `TechQuest/HANDBOOK.md` and `TechQuest/workshops/`. To check that all three app copies match, start `python3` in the repository root and paste the following block. Save the two SHA-256 checksums for the release notes.

```python
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

out = Path('../v5.0.1')
app = out / 'TechQuest.html'
kit = out / 'TechQuest-Complete.zip'
with ZipFile(kit) as archive:
    bundled = archive.read('TechQuest/dist/index.html')

assert app.read_bytes() == bundled == Path('docs/index.html').read_bytes()
for file in (app, kit):
    print(sha256(file.read_bytes()).hexdigest(), file.name)

```

If the check raises an error, resolve it before publishing. Enter `exit()` to return to the shell.

### Publish the release

1. Open **Releases → Draft a new release**. For this packaging update, create `v5.0.1` on the tested commit and use **TechQuest 5.0.1 · One app, two downloads** as the title. If the tag already exists, use a new version for any changes.
2. Copy the body of [RELEASE.md](RELEASE.md) below its title into the description. Add the two checksums in a fenced code block. Recompute them whenever either file changes.
3. Attach `TechQuest.html` and `TechQuest-Complete.zip`. Wait for both uploads. GitHub adds its own source ZIP and tarball, so there is no need to upload separate source archives.
4. Save a draft and review the target commit, title, links and both filenames. For a stable release, leave **Pre-release** off and set it as the latest release. Select **Publish release**.
5. Test each README download in a private window. Compare the downloaded checksums with the release notes. Open the HTML offline and the extracted app in a second location. Export a test profile, import it into a blank copy and compare the XP. Keep all test saves outside the repository.

For links that should always serve the newest stable version, use `releases/latest/download/TechQuest.html` and `releases/latest/download/TechQuest-Complete.zip` after the repository URL. To point to one specific build, use `releases/download/v5.0.1/` followed by its asset name. Check both new links and a previous release after publishing.

## 5. Troubleshooting

| Symptom | Check |
| --- | --- |
| Site shows a README or 404 | Check branch, `/docs`, file capitalization, deployment status and the exact site URL. |
| No Pages settings | Check admin access and plan eligibility. Public repositories support Pages on GitHub Free. |
| Last version still appears | Confirm both generated files were committed. Check the deployed commit, then refresh the browser. |
| Images broken | Keep the original case and structure of `docs/screenshots`. |
| Download link fails | Look for a draft release, private repository, incorrect tag, missing custom asset or renamed file. |
| Empty profile | Check the browser profile and address. Import the latest private JSON backup. |

## Official references

[GitHub Desktop](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop) · [File uploads](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Pages settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Release publishing](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository) · [Social preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview)

