# Publish TechQuest

This directory is ready to publish. The README is the project page. The working browser app is in `docs/index.html`. A GitHub Release provides two named downloads. Each has a different job.

| Destination | Contents | What to check |
| --- | --- | --- |
| Repository | The contents of this directory on `main` | README, artwork, source, tests and guides appear at the right level. |
| GitHub Pages | `main` → `/docs` | Opening the site launches the app directly. |
| Releases | `v5.0.0` on the reviewed commit | Both the standalone HTML and complete ZIP are attached as assets. |

## 1. Prepare a clean copy

1. Keep the original `TechQuest-5.html` and `TechQuest-5-Complete.zip` together outside your repository. Extract a **working copy** of the ZIP into a different folder.
2. Open the extracted folder containing this file. Check that `README.md`, `src`, `docs`, `dist` and `build.py` are beside it. Open `docs/index.html` in a browser and try **Start here**.
3. Inspect the public author credit in `CREDITS.json`, the README links, screenshots and commit email. If publishing a fork, update repository and Pages URLs in the README. Keep attribution and any applicable license terms intact.
4. Keep all study backups, reports, conversation exports, private handoff files, secrets and customer records outside the project. The ignored patterns only catch common names. Inspect the full change list before every commit.
5. Optionally run `python3 -B verify.py` from this folder with Python 3.10+ and Node.js 18+. On Windows use `py -3 -B verify.py`. This also rebuilds both entry files. A prebuilt copy is included.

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

Clone the existing project, fetch its latest changes, create a branch such as `release-5` and copy over the reviewed changes. Preserve the existing license, history, unrelated files and any domain configuration. Compare modified files before committing. Push the branch, create a pull request and merge after review. If Pages already publishes from a different source, check the impact before changing it. Never overwrite a published tag. If `v5.0.0` exists, choose a new tag and update the README links and release text first.

## 3. Enable GitHub Pages

1. Go to the repository in GitHub and open **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch** as the source.
3. Pick **main** and **/docs**, then select **Save**. The ready-to-run file is at the top of that directory. Leave the `.nojekyll` marker there.
4. Check the **Actions** tab for the Pages deployment. When it succeeds, return to **Settings → Pages** and choose **Visit site**. The usual project address is `https://OWNER.github.io/TechQuest/`. Use the actual displayed address if it differs.
5. In a private window, load the site, choose a temporary nickname and open **Mobile academy → Practice tickets**. Reload. A saved test profile should get the returning greeting if storage is enabled.
6. Return to the repository’s main page. Use the **About** gear to add the working site URL, a short description and topics. Under **Settings → General → Social preview**, upload `docs/screenshots/Cover.jpg`.

GitHub Pages serves the files over the web. Each visitor keeps a local browser profile. Never treat any Pages file as private. The app needs no backend, API token, custom domain or package install. Opening the URL requires a network connection. Use the standalone download for dependable offline access.

## 4. Publish the downloads

1. Open **Releases** in the repository. Choose **Draft a new release** or the first-release option.
2. Create tag `v5.0.0` on the commit that contains the tested build. Use **TechQuest 5.0.0 · Your first ticket and the mobile lab** for the title.
3. Copy the contents of [RELEASE.md](RELEASE.md) into the description. If publishing the original kit, add the checksums from the separate publisher guide. Recompute hashes for any changed files.
4. Attach the original `TechQuest-5.html` and `TechQuest-5-Complete.zip`. Wait for both uploads to finish. Check exact spelling. The automatic source archives are separate from these custom downloads.
5. Save a draft. Check the tag, commit, text and both attachments. Leave pre-release unchecked and choose latest if appropriate. Click **Publish release** when ready.
6. In a private window, test the README links. Open the downloaded HTML offline, unzip the complete kit, and verify its `dist/index.html` also opens. Test with a blank profile. Save a backup, import it on a different test origin and compare XP.

## 5. Maintain the site

After editing, run `python3 -B verify.py` and commit **both** generated files with the source. Push to the configured publishing branch and check the deployment. Keep each release tied to one version. For a future release, update the README tag, filenames and notes before committing. Copy the tested `dist/index.html` under the chosen asset name. From a clean Git checkout, create the ZIP outside the repository with `git archive --format=zip --prefix=TechQuest/ --output=../TechQuest-NEW-Complete.zip HEAD`. Replace NEW with the version. Unzip and verify the result before attaching it.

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

