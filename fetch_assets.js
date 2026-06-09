const fs = require('fs');
const path = require('path');
const https = require('https');

const ASSETS_DIR = path.join(__dirname, 'assets');

// Create assets directory if not exists
if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

// Local artifact paths (adjusting file names dynamically based on generated hash)
const GENERATED_HERO = path.join(__dirname, '../../brain/26403d33-202f-4e1f-a695-8bcfd526ed49/salon_hero_bg_1780986535775.png');
const GENERATED_ABOUT = path.join(__dirname, '../../brain/26403d33-202f-4e1f-a695-8bcfd526ed49/salon_about_img_1780986550475.png');

// Copy generated premium files
function copyLocalAssets() {
    try {
        if (fs.existsSync(GENERATED_HERO)) {
            fs.copyFileSync(GENERATED_HERO, path.join(ASSETS_DIR, 'hero-bg.jpg'));
            fs.copyFileSync(GENERATED_HERO, path.join(ASSETS_DIR, 'salon-og.jpg'));
            console.log('Successfully copied hero and og images.');
        } else {
            console.warn('Generated hero image not found at expected path:', GENERATED_HERO);
        }

        if (fs.existsSync(GENERATED_ABOUT)) {
            fs.copyFileSync(GENERATED_ABOUT, path.join(ASSETS_DIR, 'about-img.jpg'));
            console.log('Successfully copied about image.');
        } else {
            console.warn('Generated about image not found at expected path:', GENERATED_ABOUT);
        }
    } catch (err) {
        console.error('Error copying local files:', err);
    }
}

// Remote images to download
const REMOTE_ASSETS = {
    'stylist-1.jpg': 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&q=80&w=600',
    'stylist-2.jpg': 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600',
    'stylist-3.jpg': 'https://images.unsplash.com/photo-1599849002268-deff377bc83f?auto=format&fit=crop&q=80&w=600',
    'gallery-1.jpg': 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=600',
    'gallery-2.jpg': 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=600',
    'gallery-3.jpg': 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=600',
    'gallery-4.jpg': 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&q=80&w=600',
    'gallery-5.jpg': 'https://images.unsplash.com/photo-1605980776566-0486c3ac7617?auto=format&fit=crop&q=80&w=600'
};

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to download ${url}: Status code ${response.statusCode}`));
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                console.log(`Downloaded ${path.basename(dest)}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => {});
            reject(err);
        });
    });
}

async function run() {
    copyLocalAssets();
    
    console.log('Downloading remote gallery and profile assets...');
    for (const [filename, url] of Object.entries(REMOTE_ASSETS)) {
        const dest = path.join(ASSETS_DIR, filename);
        try {
            await downloadFile(url, dest);
        } catch (err) {
            console.error(`Error downloading ${filename}:`, err.message);
        }
    }
    console.log('Asset compilation complete!');
}

run();
