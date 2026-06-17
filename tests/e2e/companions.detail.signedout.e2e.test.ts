import { Builder, By, until, WebDriver } from 'selenium-webdriver';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome';
import { Options as EdgeOptions } from 'selenium-webdriver/edge';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const HEADLESS = process.env.HEADLESS !== '0';
const BROWSER = (process.env.BROWSER || 'edge').toLowerCase();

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

describe('Companion detail navigation (signed-out behavior)', () => {
  it('DETAIL-REDIRECT-001: Clicking a companion redirects to sign-in when signed out', async () => {
    await driver.get(`${BASE_URL}/companions`);

    // Find a link to a companion detail
    const links = await driver.findElements(By.css("a[href^='/companions/']"));
    if (links.length === 0) {
      // If no companions are present, we skip this test gracefully
      console.warn('No companion links found; skipping redirect test.');
      return;
    }
    const href = await links[0].getAttribute('href');
    // Navigate directly to the companion detail URL
    await driver.get(href);

    // Should redirect to /sign-in
    await driver.wait(async () => (await driver.getCurrentUrl()).includes('/sign-in'), 15000);
  });
});
