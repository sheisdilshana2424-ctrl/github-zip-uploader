# GitHub ZIP Uploader

A simple, browser-based utility to upload ZIP files directly to GitHub repositories.

## Features

- **No Backend Required**: Runs entirely in your browser
- **Secure Token Handling**: GitHub token is never stored—only kept in memory for the current session
- **Folder Structure Preservation**: Automatically maintains the exact folder structure from your ZIP file
- **Direct GitHub API Integration**: Uses GitHub REST API for file uploads

## How to Use

### 1. Create a GitHub Personal Access Token

1. Go to [GitHub Settings → Developer settings → Personal access tokens](https://github.com/settings/tokens)
2. Click **Generate new token (classic)**
3. Give it a name (e.g., "ZIP Uploader")
4. Select the following scopes:
   - `repo` (Full control of private repositories)
5. Click **Generate token**
6. Copy the token (you won't be able to see it again)

### 2. Use the ZIP Uploader

1. Open the GitHub ZIP Uploader website
2. Paste your GitHub Personal Access Token
3. Enter your GitHub username
4. Enter the repository name (must already exist)
5. Select your ZIP file
6. Click **Upload to GitHub**
7. Watch the status log for progress and results

### 3. Verify Your Upload

After upload completes, check your GitHub repository to verify that all files have been uploaded with the correct folder structure.

## Security Notes

- **Token is Never Stored**: Your GitHub token is only kept in memory during the current browser session
- **No Cookies or LocalStorage**: The token is not saved to browser storage
- **Direct API Communication**: Files are uploaded directly to GitHub API, not through any intermediary server
- **Clear Session**: Close the browser tab to clear the token from memory

## Requirements

- A GitHub account with a Personal Access Token
- An existing GitHub repository where you have write access
- A ZIP file to upload

## Technical Details

- **Frontend**: HTML, CSS, JavaScript
- **Libraries**: JSZip for ZIP file extraction
- **API**: GitHub REST API (`PUT /repos/{owner}/{repo}/contents/{path}`)
- **Hosting**: GitHub Pages

## Limitations

- The repository must already exist (this tool does not create repositories)
- Each file is uploaded with a separate commit
- Large ZIP files may take longer to process
- GitHub API rate limits apply (60 requests per hour for unauthenticated, 5000 for authenticated)

## License

This project is open source and available under the MIT License.
