const ftp = require('basic-ftp');
const config = require('./ftp-config.json');

async function testConnection() {
    const client = new ftp.Client();
    client.ftp.verbose = true;

    console.log('🔄 Connecting to FTP server...');
    console.log(`  Host: ${config.host}:${config.port}`);
    console.log(`  User: ${config.user}`);
    console.log(`  Secure: ${config.secure}`);

    try {
        await client.access({
            host: config.host,
            user: config.user,
            password: config.password,
            port: config.port,
            secure: config.secure,
            passive: true
        });

        console.log('✅ FTP Connection successful!');

        console.log('📁 Current directory contents:');
        const list = await client.list();
        list.forEach(file => {
            console.log(`  ${file.type === 1 ? '📂' : '📄'} ${file.name} (${file.size} bytes)`);
        });

    } catch (err) {
        console.error('❌ FTP Connection error:', err.message);
        if (err.message.includes('425')) {
            console.log('💡 TIP: Error 425 often means a firewall is blocking the data connection (Passive Mode issues).');
        }
    } finally {
        client.close();
    }
}

testConnection();
