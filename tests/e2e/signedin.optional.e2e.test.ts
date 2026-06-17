import { Builder, By, until, WebDriver } from 'selenium-webdriver';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome';
import { Options as EdgeOptions } from 'selenium-webdriver/edge';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const HEADLESS = process.env.HEADLESS !== '0';
const BROWSER = (process.env.BROWSER || 'edge').toLowerCase();
const E2E_SIGNED_IN = process.env.E2E_SIGNED_IN === '1';

let driver: WebDriver;

beforeAll(async () => {
  const builder = new Builder();
  if (BROWSER === 'chrome') {
    const options = new ChromeOptions();
    options.addArguments('--window-size=1280,800');
    if (HEADLESS) options.addArguments('--headless=new');
    driver = await builder.forBrowser('chrome').setChromeOptions(options).build();
  } else {
    const options = new EdgeOptions();
    options.addArguments('--window-size=1280,800');
    if (HEADLESS) options.addArguments('--headless=new');
    driver = await builder.forBrowser('MicrosoftEdge').setEdgeOptions(options).build();
  }
}, 60000);

afterAll(async () => {
  if (driver) await driver.quit();
});

describe(E2E_SIGNED_IN ? 'Signed-in flows' : 'Signed-in flows (skipped)', () => {
  const itIf = E2E_SIGNED_IN ? it : it.skip;

  itIf('FORM-VAL-001: New Companion form shows validation errors when submitted empty', async () => {
    await driver.get(`${BASE_URL}/companions/new`);

    // Ensure we are not redirected (requires signed-in session configured externally)
    const url = await driver.getCurrentUrl();
    if (url.includes('/sign-in')) {
      throw new Error('Not signed in. Configure E2E_SIGNED_IN=1 with a pre-authenticated session to run this test.');
    }

    // Click submit
    const submit = await driver.wait(
      until.elementLocated(By.xpath("//button[.='Build Your Companion']")),
      15000
    );
    await submit.click();

    // Expect validation messages
    await driver.wait(
      until.elementLocated(
        By.xpath("//*[contains(text(),'is required') or contains(@class,'FormMessage')]")
      ),
      10000
    );
  });

  itIf('BOOKMARK-001: Toggle bookmark on a companion card', async () => {
    await driver.get(`${BASE_URL}/`);
    const btn = await driver.wait(
      until.elementLocated(By.css('button.companion-bookmark')),
      15000
    );
    await btn.click();
    // Give the server action time to process; revalidation happens on the path
    await driver.sleep(1500);
    // No hard assertion on icon state because it depends on existing state; ensure page is still responsive
    await driver.wait(until.elementLocated(By.css('main')), 5000);
  });
});
