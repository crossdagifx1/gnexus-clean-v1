const ftp = require('basic-ftp');
const fs = require('fs');
const config = require('./ftp-config.json');

async function deploy() {
    console.log('🚀 Starting deployment...');

    const client = new ftp.Client();
    client.ftp.verbose = true;

    try {
        await client.access({
            host: config.host,
            user: config.user,
            password: config.password,
            port: config.port,
            secure: config.secure,
            passive: true
        });

        console.log('✅ Connected to FTP server');

        const distPath = './dist.zip';

        if (!fs.existsSync(distPath)) {
            throw new Error('dist.zip not found. Please run build first');
        }

        const remotePath = 'dist.zip';
        console.log('📤 Uploading dist.zip to remote server...');

        await client.uploadFrom(distPath, remotePath);
        console.log('✅ Upload completed');

        console.log('📄 Uploaded file size:', fs.statSync(distPath).size, 'bytes');

        const remoteFiles = await client.list();
        console.log('🔍 Remote directory contents:');
        remoteFiles.forEach(file => {
            console.log(`  ${file.type === 'd' ? '📂' : '📄'} ${file.name} (${file.size} bytes)`);
        });

    } catch (err) {
        console.error('❌ Error during deployment:', err);
    } finally {
        client.close();
    }
}

deploy();
