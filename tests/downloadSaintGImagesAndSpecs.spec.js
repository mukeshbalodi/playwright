// download-product-images.spec.js

const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

// ==========================================
// CONFIG
// ==========================================

const CSV_FILE = 'SaintGUrlsShoeAndBags.csv';
const IMAGE_FOLDER = 'Saint G Shoe Images';
const OUTPUT_CSV = 'SaintGShoeSpecifications.csv';

// ==========================================
// CREATE IMAGE FOLDER
// ==========================================

if (!fs.existsSync(IMAGE_FOLDER)) {

    fs.mkdirSync(IMAGE_FOLDER);

    console.log(`✅ Created Folder: ${IMAGE_FOLDER}`);

} else {

    console.log(`✅ Folder Already Exists: ${IMAGE_FOLDER}`);
}

// ==========================================
// READ CSV URLS
// ==========================================

function readUrlsFromCSV(filePath) {

    console.log(`\n📄 Reading CSV File: ${filePath}`);

    const csvData = fs.readFileSync(filePath, 'utf-8');

    const urls = csvData
        .split('\n')
        .slice(1)
        .map(line => line.replace(/"/g, '').trim())
        .filter(line => line.length > 0);

    console.log(`✅ URLs Loaded: ${urls.length}`);

    return urls;
}

// ==========================================
// DOWNLOAD IMAGE
// ==========================================

function downloadImage(url, filePath) {

    return new Promise((resolve, reject) => {

        console.log(`⬇️ Starting Download: ${url}`);

        const client = url.startsWith('https')
            ? https
            : http;

        const request = client.get(url, response => {

            console.log(`📡 Response Status: ${response.statusCode}`);

            if (response.statusCode !== 200) {

                reject(`Failed: ${response.statusCode}`);
                return;
            }

            const file = fs.createWriteStream(filePath);

            response.pipe(file);

            file.on('finish', () => {

                file.close();

                console.log(`✅ Download Complete: ${filePath}`);

                resolve();
            });
        });

        request.setTimeout(30000, () => {

            console.log(`⏰ Download Timeout: ${url}`);

            request.destroy();

            reject('Download Timeout');
        });

        request.on('error', err => {

            console.log(`❌ Download Error: ${err.message}`);

            reject(err.message);
        });
    });
}

// ==========================================
// CLEAN TEXT
// ==========================================

function cleanText(text) {

    if (!text) return '';

    return text
        .replace(/\s+/g, ' ')
        .replace(/"/g, '""')
        .trim();
}

// ==========================================
// GET ACCORDION CONTENT
// ==========================================

async function getAccordionContent(page, sectionName) {

    console.log(`\n🔍 Extracting Section: ${sectionName}`);

    try {

        const buttons = page.locator('button');

        const count = await buttons.count();

        console.log(`📌 Total Buttons Found: ${count}`);

        for (let i = 0; i < count; i++) {

            const button = buttons.nth(i);

            const text = await button.textContent();

            if (text && text.includes(sectionName)) {

                console.log(`✅ Found Section Button: ${sectionName}`);

                await button.click({
                    force: true
                });

                console.log(`🖱️ Clicked Section: ${sectionName}`);

                await page.waitForTimeout(1500);

                const details = button.locator(
                    'xpath=ancestor::details[1]'
                );

                if (await details.count() > 0) {

                    console.log(`📦 Details Container Found`);

                    const content =
                        await details.textContent();

                    console.log(`✅ ${sectionName} Extracted Successfully`);

                    return cleanText(
                        content.replace(sectionName, '')
                    );
                }

                console.log(`⚠️ Using Fallback Extraction`);

                const content = await button.evaluate(el => {

                    let parent = el.parentElement;

                    while (parent) {

                        const text = parent.innerText;

                        if (text && text.length > 50) {
                            return text;
                        }

                        parent = parent.parentElement;
                    }

                    return '';
                });

                console.log(`✅ Fallback Extraction Complete`);

                return cleanText(
                    content.replace(sectionName, '')
                );
            }
        }

        console.log(`❌ Section Not Found: ${sectionName}`);

        return '';

    } catch (err) {

        console.log(
            `❌ ${sectionName} Extraction Error:`,
            err
        );

        return '';
    }
}

// ==========================================
// TEST
// ==========================================

test('Download images and generate CSV', async ({ page }) => {

    test.setTimeout(0);

    console.log('\n===================================');
    console.log('🚀 SCRIPT STARTED');
    console.log('===================================\n');

    const productUrls = readUrlsFromCSV(CSV_FILE);

    console.log(`\n📦 Total Product URLs: ${productUrls.length}`);

    // ==========================================
    // CSV HEADER
    // ==========================================

    let csvContent =
        'Image ID,Product Name,Product Price,Product URL,Image URL,Product ID,Description,Other Information,Sustainability\n';

    console.log(`✅ CSV Header Created`);

    // ==========================================
    // PRODUCT COUNTER
    // ==========================================

    let productCounter = 10269;

    // ==========================================
    // LOOP PRODUCT URLS
    // ==========================================

    for (const productUrl of productUrls) {

        console.log('\n===================================');
        console.log(`🌐 Opening Product URL`);
        console.log(productUrl);
        console.log('===================================\n');

        try {

            // ==========================================
            // OPEN PAGE
            // ==========================================

            console.log(`⏳ Navigating To Page...`);

            await page.goto(productUrl, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });

            console.log(`✅ Page Loaded`);

            await page.waitForTimeout(5000);

            // ==========================================
            // PRODUCT NAME
            // ==========================================

            console.log(`🔍 Extracting Product Name...`);

            let productName = '';

            try {

                productName = await page.locator(
                    'h1, .product-single__title, .product-title'
                ).first().textContent();

                console.log(`✅ Product Name: ${productName}`);

            } catch {

                console.log(`❌ Product Name Not Found`);

                productName = '';
            }

           // ==========================================
console.log(`🔍 Extracting Product Price...`);

let productPrice = '';

try {

    // FIRST TRY REGULAR PRICE ONLY
    // This avoids matching "product__price on-sale"

    productPrice = await page.locator(
        "span.product__price:not(.on-sale)"
    ).first().textContent();

    productPrice = cleanText(productPrice);

    console.log(`✅ Regular Price Found: ${productPrice}`);

} catch {

    console.log(`⚠️ Regular Price Not Found`);

    try {

        // SECOND TRY SALE PRICE

        productPrice = await page.locator(
            "span.product__price.on-sale"
        ).first().textContent();

        productPrice = cleanText(productPrice);

        console.log(`✅ On Sale Price Found: ${productPrice}`);

    } catch {

        console.log(`❌ Product Price Not Found`);

        productPrice = '';
    }
}
            // ==========================================
            // PRODUCT ID
            // ==========================================

            console.log(`🔍 Extracting Product ID...`);

            let productId = '';

            try {

                productId = await page.locator(
                    "[class='product-single__sku']"
                ).first().textContent();

                console.log(`✅ Product ID: ${productId}`);

            } catch {

                console.log(`❌ Product ID Not Found`);

                productId = '';
            }

            // ==========================================
            // DESCRIPTION
            // ==========================================

            const description =
                await getAccordionContent(
                    page,
                    'Description'
                );

            // ==========================================
            // OTHER INFORMATION
            // ==========================================

            const otherInformation =
                await getAccordionContent(
                    page,
                    'Other Information'
                );

            // ==========================================
            // SUSTAINABILITY
            // ==========================================

            const sustainability =
                await getAccordionContent(
                    page,
                    'Sustainability'
                );

            // ==========================================
            // PRODUCT HANDLE
            // ==========================================

            const productHandle =
                productCounter.toString();

            console.log(`🏷️ Product Handle: ${productHandle}`);

            // ==========================================
            // IMAGE URLS
            // ==========================================

            console.log(`🖼️ Extracting Image URLs...`);

            const imageUrls = await page.$$eval(
                "[class='product__thumb-item'] img",
                images => {

                    const unique = new Set();

                    images.forEach(img => {

                        let src = img.src;

                        if (src) {

                            src = src.split('?')[0];

                            if (src.startsWith('//')) {
                                src = 'https:' + src;
                            }

                            unique.add(src);
                        }
                    });

                    return [...unique];
                }
            );

            console.log(`✅ Images Found: ${imageUrls.length}`);

            // ==========================================
            // NO IMAGES
            // ==========================================

            if (imageUrls.length === 0) {

                console.log('❌ No Images Found');

                productCounter++;

                continue;
            }

            // ==========================================
            // DOWNLOAD IMAGES
            // ==========================================

            let imageIndex = 1;

            for (const imageUrl of imageUrls) {

                try {

                    console.log(`\n⬇️ Processing Image ${imageIndex}`);

                    const extension =
                        path.extname(imageUrl) || '.jpg';

                    const imageName =
                        `${productHandle}_${imageIndex}`;

                    const fileName =
                        `${imageName}${extension}`;

                    const filePath =
                        path.join(
                            IMAGE_FOLDER,
                            fileName
                        );

                    console.log(`📝 Image Name: ${imageName}`);

                    await downloadImage(
                        imageUrl,
                        filePath
                    );

                    console.log(
                        `✅ Downloaded: ${fileName}`
                    );

                    // ==========================================
                    // CSV ROW
                    // ==========================================

                    csvContent +=
`"${imageName}","${cleanText(productName)}","${cleanText(productPrice)}","${productUrl}","${imageUrl}","${cleanText(productId)}","${cleanText(description)}","${cleanText(otherInformation)}","${cleanText(sustainability)}"\n`;

                    console.log(`✅ CSV Row Added`);

                    imageIndex++;

                } catch (err) {

                    console.log(
                        `❌ Image Download Failed: ${err}`
                    );
                }
            }

            console.log(`\n✅ Product Completed Successfully`);

            // ==========================================
            // NEXT PRODUCT COUNTER
            // ==========================================

            productCounter++;

        } catch (err) {

            console.log(
                `❌ Failed Product: ${productUrl}`
            );

            console.log(err);
        }
    }

    // ==========================================
    // SAVE CSV
    // ==========================================

    console.log(`\n💾 Saving CSV File...`);

    fs.writeFileSync(
        OUTPUT_CSV,
        csvContent
    );

    console.log('\n===================================');

    console.log(
        '🎉 ALL IMAGES DOWNLOADED'
    );

    console.log(
        `📄 CSV SAVED: ${OUTPUT_CSV}`
    );

    console.log(
        '==================================='
    );
});