import { Builder, By, until, WebDriver } from 'selenium-webdriver';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome';
import { Options as EdgeOptions } from 'selenium-webdriver/edge';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const HEADLESS = process.env.HEADLESS !== '0';
const BROWSER = (process.env.BROWSER || 'chrome').toLowerCase(); // 'chrome' | 'edge'

let driver: WebDriver;

beforeAll(async () => {
  const builder = new Builder();

  if (BROWSER === 'edge') {
    const options = new EdgeOptions();
    options.addArguments('--window-size=1280,800');
    if (HEADLESS) options.addArguments('--headless=new');
    driver = await builder.forBrowser('MicrosoftEdge').setEdgeOptions(options).build();
  } else {
    const options = new ChromeOptions();
    options.addArguments('--window-size=1280,800');
    if (HEADLESS) options.addArguments('--headless=new');
    driver = await builder.forBrowser('chrome').setChromeOptions(options).build();
  }
}, 60000);

afterAll(async () => {
  if (driver) await driver.quit();
});

describe('Converso E2E Smoke', () => {
  it('NAV-001: Navbar shows Sign In when signed out', async () => {
    await driver.get(`${BASE_URL}/`);
    await driver.wait(until.elementLocated(By.css('nav.navbar')), 15000);
    const signInButtons = await driver.findElements(By.xpath("//*[text()='Sign In']"));
    expect(signInButtons.length).toBeGreaterThan(0);
  });

  it('AUTH-REDIRECT-001: Protected /companions/new redirects to /sign-in', async () => {
    await driver.get(`${BASE_URL}/companions/new`);
    await driver.wait(async () => (await driver.getCurrentUrl()).includes('/sign-in'), 15000);
    const url = await driver.getCurrentUrl();
    expect(url).toContain('/sign-in');
  });

  it('HOME-001: Home shows Popular Companions heading', async () => {
    await driver.get(`${BASE_URL}/`);
    await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'Popular Companions')]")),
      15000
    );
  });
});
