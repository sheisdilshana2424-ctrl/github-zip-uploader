const form = document.getElementById('uploadForm');
const statusLog = document.getElementById('statusLog');
const uploadBtn = document.querySelector('.btn-upload');
const rootFolderModal = document.getElementById('rootFolderModal');
const modalQuestion = document.getElementById('modalQuestion');
const btnKeepFolder = document.getElementById('btnKeepFolder');
const btnStripFolder = document.getElementById('btnStripFolder');

let logEntries = [];
let userChoiceForRootFolder = null;

function addLog(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const entry = `[${timestamp}] ${message}`;
    logEntries.push({ message: entry, type });

    const logDiv = document.createElement('div');
    logDiv.className = `log-entry ${type}`;
    logDiv.textContent = entry;

    statusLog.appendChild(logDiv);
    statusLog.scrollTop = statusLog.scrollHeight;

    if (!statusLog.classList.contains('active')) {
        statusLog.classList.add('active');
    }
}

function clearLog() {
    logEntries = [];
    statusLog.innerHTML = '';
    statusLog.classList.remove('active');
}

function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function detectSingleRootFolder(files) {
    if (files.length === 0) return null;

    // Get all root-level paths (first part before /)
    const rootFolders = new Set();
    for (const { path } of files) {
        const parts = path.split('/');
        rootFolders.add(parts[0]);
    }

    // If there's exactly one root folder, return it
    if (rootFolders.size === 1) {
        return Array.from(rootFolders)[0];
    }

    return null;
}

function showRootFolderModal(folderName) {
    return new Promise((resolve) => {
        modalQuestion.textContent = `Keep the first folder name "${folderName}"?`;
        rootFolderModal.classList.add('active');

        const handleKeep = () => {
            rootFolderModal.classList.remove('active');
            btnKeepFolder.removeEventListener('click', handleKeep);
            btnStripFolder.removeEventListener('click', handleStrip);
            resolve(true);
        };

        const handleStrip = () => {
            rootFolderModal.classList.remove('active');
            btnKeepFolder.removeEventListener('click', handleKeep);
            btnStripFolder.removeEventListener('click', handleStrip);
            resolve(false);
        };

        btnKeepFolder.addEventListener('click', handleKeep);
        btnStripFolder.addEventListener('click', handleStrip);
    });
}

async function uploadFileToGitHub(token, username, repo, filePath, fileContent) {
    const url = `https://api.github.com/repos/${username}/${repo}/contents/${filePath}`;
    
    try {
        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: `upload ${filePath}`,
                content: fileContent,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `HTTP ${response.status}`);
        }

        return true;
    } catch (error) {
        throw error;
    }
}

async function processZipFile(zipFile, token, username, repo) {
    try {
        addLog(`Reading ZIP file: ${zipFile.name}`, 'info');
        
        const zip = new JSZip();
        const zipContent = await zip.loadAsync(zipFile);
        
        const files = [];
        zipContent.forEach((relativePath, file) => {
            if (!file.dir) {
                files.push({ path: relativePath, file });
            }
        });

        if (files.length === 0) {
            addLog('No files found in ZIP', 'warning');
            return;
        }

        addLog(`Found ${files.length} file(s) to upload`, 'info');

        // Detect if there's a single root folder
        const singleRootFolder = detectSingleRootFolder(files);
        let keepRootFolder = true;

        if (singleRootFolder) {
            addLog(`Detected single root folder: "${singleRootFolder}"`, 'info');
            keepRootFolder = await showRootFolderModal(singleRootFolder);
            
            if (keepRootFolder) {
                addLog(`Keeping folder structure as-is`, 'info');
            } else {
                addLog(`Stripping root folder "${singleRootFolder}" from paths`, 'info');
            }
        }

        for (let i = 0; i < files.length; i++) {
            let { path, file } = files[i];
            
            // Strip root folder if user chose NO
            if (!keepRootFolder && singleRootFolder) {
                const prefix = singleRootFolder + '/';
                if (path.startsWith(prefix)) {
                    path = path.substring(prefix.length);
                }
            }

            try {
                addLog(`Uploading (${i + 1}/${files.length}): ${path}`, 'info');
                
                const fileData = await file.async('arraybuffer');
                const base64Content = arrayBufferToBase64(fileData);
                
                await uploadFileToGitHub(token, username, repo, path, base64Content);
                
                addLog(`✓ Successfully uploaded: ${path}`, 'success');
            } catch (error) {
                addLog(`✗ Failed to upload ${path}: ${error.message}`, 'error');
            }
        }

        addLog('Upload process completed', 'success');
    } catch (error) {
        addLog(`Error processing ZIP: ${error.message}`, 'error');
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'Upload to GitHub';
    }
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    clearLog();

    const token = document.getElementById('token').value.trim();
    const username = document.getElementById('username').value.trim();
    const repo = document.getElementById('repo').value.trim();
    const zipFile = document.getElementById('zipFile').files[0];

    if (!token || !username || !repo || !zipFile) {
        addLog('Please fill in all fields', 'error');
        return;
    }

    if (!zipFile.name.endsWith('.zip')) {
        addLog('Please select a valid ZIP file', 'error');
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Uploading...';

    addLog(`Starting upload to ${username}/${repo}`, 'info');
    addLog('Token is stored only in memory and will not be persisted', 'info');

    await processZipFile(zipFile, token, username, repo);
});
