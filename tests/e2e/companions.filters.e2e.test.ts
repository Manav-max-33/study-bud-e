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

describe('Companions - Filters & Search (Signed-out)', () => {
  it('LIST-001: /companions renders list UI', async () => {
    await driver.get(`${BASE_URL}/companions`);
    // Wait for either grid or table variant
    await driver.wait(
      until.elementLocated(
        By.xpath("//*[contains(@class,'companions-grid')] | //*[contains(@class,'companion-list')]//table")
      ),
      15000
    );
  });

  it('LIST-002: Filter by subject updates URL (maths)', async () => {
    await driver.get(`${BASE_URL}/companions`);
    // Open SubjectFilter trigger
    const trigger = await driver.wait(
      until.elementLocated(By.xpath("//button[contains(@class,'input') and .//*[text()='Subject']]|//button[contains(@class,'input') and .//*[contains(@class,'SelectValue')]]")),
      15000
    );
    await trigger.click();

    // Click the "maths" option
    const maths = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(@role,'option') or contains(@class,'SelectItem')][.='maths']")),
      10000
    );
    await maths.click();

    // URL should contain subject=maths
    await driver.wait(async () => (await driver.getCurrentUrl()).includes('subject=maths'), 10000);
  });

  it('LIST-003: Search updates URL with topic query', async () => {
    await driver.get(`${BASE_URL}/companions`);
    const input = await driver.wait(
      until.elementLocated(By.xpath("//input[@placeholder='Search companions...']")),
      15000
    );
    await input.clear();
    await input.sendKeys('Derivatives');

    // Debounce is 500ms; allow time for URL update
    await driver.sleep(1200);

    await driver.wait(async () => (await driver.getCurrentUrl()).includes('topic=Derivatives'), 10000);
  });
});
