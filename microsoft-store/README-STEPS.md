# Microsoft Store package: easy steps (live app is NOT touched)

Keep this folder as `microsoft-store/` on a separate branch (e.g. `microsoft-store`).
Your `main` branch, APK build and GitHub Pages stay exactly as they are.

## Part A: Get your 3 identity values (Partner Center)
1. Open partner.microsoft.com/dashboard and go to **Apps and games**.
2. Open your app (or **New product > MSIX or PWA app** and reserve the name "My Study App 9 & 10").
3. Go to **Product management > Product identity**.
4. Copy these 3 values into `package-settings.json`:
   - Package/Identity/Name
   - Package/Identity/Publisher (starts with `CN=`)
   - Package/Properties/PublisherDisplayName

## Part B: Make the package (PWABuilder)
1. Open pwabuilder.com and paste your live app link. Tap **Start**.
2. Wait for the report. Red items are errors, yellow are only warnings. Warnings do not block the Store.
3. Tap **Package for Stores**, choose **Windows**, then **Generate Package**.
4. Fill the form using `package-settings.json`:
   - Package ID = Package/Identity/Name
   - Publisher ID = the `CN=...` value
   - Publisher display name = the PublisherDisplayName value
   - App version = `1.0.0.0`
   - Turn **Classic package** OFF
5. Tap **Generate** and download the zip. Unzip it.

## Part C: Upload to Microsoft Store
1. In Partner Center open your app, then **Start your submission > Packages**.
2. Upload the **.msixbundle** (or .msix) file from the zip. Do NOT upload the test-signing files or the .cer file.
3. Fill the other sections: Pricing, Properties (category Education), Age ratings, Store listing (description, screenshots at least 1, 1366x768 or bigger).
4. Add a **Privacy policy URL** if the app collects any data (it has login name and results).
5. Submit for certification.

## Common errors and the fix
| Error | Fix |
|---|---|
| "Package identity name / publisher does not match" | Re-generate the package and copy the 3 values exactly from Product identity. |
| "Version already exists / must be higher" | Raise the version, e.g. 1.0.1.0, and re-generate. |
| "Invalid version number" | Use 4 parts and last part 0. |
| PWABuilder cannot read the site | Open the live link in the browser first. It must load over https. |
| Missing screenshots or listing info | Add them in the Store listing section; not a package problem. |

## If an error still appears
Send me the exact text or a screenshot and which step it happened on.
