const { test } = require('@playwright/test');
const fs = require('fs');

test('Extract all product URLs from all pages', async ({ page }) => {

    // Increase timeout
    test.setTimeout(0);

    const allUrls = new Set();

    await page.goto('https://www.saintg.in/collections/all', {
        waitUntil: 'domcontentloaded'
    });

    let pageNumber = 1;

    while (true) {

        console.log(`\nScraping Page: ${pageNumber}`);

        // =====================================
        // WAIT SMALL TIME
        // =====================================

        await page.waitForTimeout(3000);

        // =====================================
        // EXTRACT PRODUCT URLS
        // =====================================

        const urls = await page.$$eval(
            'a[href*="/products/"]',
            elements => {

                const unique = new Set();

                elements.forEach(el => {

                    let href = el.href;

                    if (
                        href &&
                        href.includes('/products/')
                    ) {

                        href = href.split('?')[0];

                        unique.add(href);
                    }
                });

                return [...unique];
            }
        );

        // Add URLs
        urls.forEach(url => allUrls.add(url));

        console.log(`URLs On Current Page: ${urls.length}`);
        console.log(`Total Unique URLs: ${allUrls.size}`);

        // =====================================
        // NEXT BUTTON
        // =====================================

        const nextButton = page.locator("//a[@title='Next']");

        // Check existence
        const exists = await nextButton.count();

        // Stop if no next page
        if (exists === 0) {

            console.log('\nNo More Pages Found');
            break;
        }

        // Check if visible
        const visible = await nextButton.first().isVisible();

        if (!visible) {

            console.log('\nNext Button Not Visible');
            break;
        }

        console.log('Clicking Next Page...');

        // =====================================
        // CLICK NEXT
        // =====================================

        await nextButton.first().click();

        // Wait after click
        await page.waitForLoadState('networkidle');

        pageNumber++;
    }

    // =====================================
    // SAVE CSV
    // =====================================

    let csv = 'ProductURL\n';

    [...allUrls].forEach(url => {
        csv += `"${url}"\n`;
    });

    fs.writeFileSync('all_product_urls.csv', csv);

    console.log('\n====================================');
    console.log(`FINAL URL COUNT: ${allUrls.size}`);
    console.log('CSV SAVED SUCCESSFULLY');
    console.log('====================================');
});