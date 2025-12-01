import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a dummy GIF file
const dummyGifPath = path.join(__dirname, 'test.gif');
fs.writeFileSync(dummyGifPath, 'GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff\x21\xf9\x04\x01\x00\x00\x00\x00\x2c\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02\x44\x01\x00\x3b');

async function testUpload() {
    try {
        const form = new FormData();
        form.append('gif', fs.createReadStream(dummyGifPath));
        form.append('templateName', 'test_template');
        form.append('boothId', 'test_booth');

        console.log('Attempting upload to https://localhost:8080/upload-gif...');

        // Note: We need to allow self-signed certs for localhost
        const response = await axios.post('https://localhost:8080/upload-gif', form, {
            headers: {
                ...form.getHeaders(),
            },
            httpsAgent: new (await import('https')).Agent({ rejectUnauthorized: false })
        });

        console.log('Upload successful!');
        console.log('Response:', response.data);
    } catch (error) {
        console.error('Upload failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    } finally {
        // Cleanup
        if (fs.existsSync(dummyGifPath)) {
            fs.unlinkSync(dummyGifPath);
        }
    }
}

testUpload();
