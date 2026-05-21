const { test, expect } = require('@playwright/test');

test('invalid Login', async ({ browser }) => {
    // playwright test code with proxies, cookies and other data
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('https://practice.expandtesting.com/login');
    await page.locator('#username').type('practice');
    await page.locator('#password').type('SuperSecretPasswordrt!');
    await page.locator('#submit-login').click();
    await expect(page.locator('#flash')).toContainText('Your password is invalid!');
   
});

//default browser context we do not need any additional code to create a browser context, playwright will automatically create a new browser context for each test and it will be closed after the test is finished.
test('valid Login', async ({ browser }) => {
    // playwright test code with proxies, cookies and other data
    const context = await browser.newContext();
    const page = await context.newPage();
    const username = page.locator("[name='user-name']");
    const password = page.locator("[name='password']");
    const submitButton = page.locator("input[type='submit']");
    await page.goto('https://www.saucedemo.com/');
    await username.type('standard_user');
    await password.type('secret_sauce');
    await submitButton.click();

    await page.locator("(//button[contains(text(),'Add to cart')])[6]").click();
    await page.locator("(//button[contains(text(),'Add to cart')])[1]").click();
    await expect(page.locator("[class='shopping_cart_badge']")).toHaveText('2');
    console.log(await page.locator('.inventory_item_name').nth(5).textContent()); // 6th item (0-based)
    console.log(await page.locator('.inventory_item_name').nth(0).textContent()); // 1st item
    
    await page.locator('.shopping_cart_link').click();
    await page.locator("[name='checkout']").click();
    await page.locator("[name='firstName']").type('John');
    await page.locator("[name='lastName']").type('Doe');    
    await page.locator("[name='postalCode']").type('12345');
    await page.locator("[name='continue']").click();
    console.log("clciked on continue button");
    await expect(page.locator(".summary_total_label")).toHaveText('Total: $49.66');
    console.log("Total price is correct");
    await page.locator("[name='finish']").click();
    await expect(page.locator(".complete-header")).toHaveText("Thank you for your order!");
    console.log("Order is completed successfully");
   
});



test.only('@Web client App Login ', async ({ browser }) => {
    const email = process.env.email;
    const password = process.env.PASSWORD;
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('https://rahulshettyacademy.com/client/#/auth/login');
    await page.locator('#userEmail').type(email);
    await page.locator('#userPassword').type(password);
    await page.locator("[value='Login']").click();
    await expect(page).toHaveTitle("Let's Shop");
    await page.locator('button:has-text("Cart")').nth(0).click();
    await expect(page.locator('button:has-text("Cart") label')).toHaveText('1');
    await page.getByRole('button', { name: 'ORDERS' }).hover();
    console.log("hovered on Cart icon");
     // await page.getByRole('button', { name: 'View' }).nth(0).click();
    console.log("Clicked on View button");
    for(let i = 0; i < 5; i++) {
        await page.getByRole('checkbox').nth(i).check();
        await expect(page.getByRole('checkbox').nth(i)).toBeChecked();
        console.log(`Checkbox ${i+1} is checked`);

    }
    for(let i = 0; i < 5; i++) {
        await page.getByRole('checkbox').nth(i).uncheck();
        await expect(page.getByRole('checkbox').nth(i)).not.toBeChecked();
        console.log(`Checkbox ${i+1} is unchecked`);
           }

           await page.getByRole('button',{ name: 'orders' }).click();
           console.log("Clicked on Orders button");
   //await page.waitForTimeout(5000);
  

});


test('test demo', async ({ page }) => {

    await page.goto('https://playwright.dev/docs/writing-tests');

    const apiLink = page.getByRole('link', { name: 'API' }).nth(0);

    await apiLink.click();

    // Get color
    const color = await apiLink.evaluate((el) => {
        return window.getComputedStyle(el).color;
    });

    console.log(`Color of API link: ${color}`);

    // Verify color
    expect(color).toBe('rgb(26, 126, 31)'); // change expected value if needed

    const count = await page.getByRole('link', { name: 'API' }).count();
    

    console.log(`Total number of API links: ${count}`);

    await page.waitForTimeout(5000);
    console.log("Test completed successfully");
});









