import { chromium, Browser, Page } from 'playwright';

export interface ProductInfo {
  name: string;
  price: number;
  originalPrice?: number;
  image?: string;
  platform: string;
}

export class PriceScraper {
  private browser: Browser | null = null;

  async init() {
    if (!this.browser) {
      this.browser = await chromium.launch({ 
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
    return this.browser;
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  async scrape(url: string): Promise<ProductInfo | null> {
    await this.init();
    
    const platform = this.detectPlatform(url);
    const page = await this.browser!.newPage();
    
    try {
      await page.goto(url, { 
        waitUntil: 'domcontentloaded', 
        timeout: 30000 
      });
      
      await page.waitForTimeout(2000);
      
      let productInfo: ProductInfo | null = null;
      
      switch (platform) {
        case 'taobao':
          productInfo = await this.scrapeTaobao(page);
          break;
        case 'jd':
          productInfo = await this.scrapeJD(page);
          break;
        case 'pdd':
          productInfo = await this.scrapePDD(page);
          break;
        case 'amazon':
          productInfo = await this.scrapeAmazon(page);
          break;
        default:
          productInfo = await this.scrapeGeneric(page);
      }
      
      if (productInfo) {
        productInfo.platform = platform;
      }
      
      return productInfo;
    } catch (error) {
      console.error(`Error scraping ${url}:`, error);
      return null;
    } finally {
      await page.close();
    }
  }

  private detectPlatform(url: string): string {
    if (url.includes('taobao.com') || url.includes('tmall.com')) return 'taobao';
    if (url.includes('jd.com')) return 'jd';
    if (url.includes('pinduoduo.com') || url.includes('yangkeduo.com')) return 'pdd';
    if (url.includes('amazon.com') || url.includes('amazon.cn')) return 'amazon';
    return 'unknown';
  }

  private async scrapeTaobao(page: Page): Promise<ProductInfo | null> {
    try {
      const name = await page.locator('.tb-main-title, [class*="Title--title"], h1').first().textContent();
      
      const priceText = await page.locator('.tb-rmb-num, [class*="Price--price"], .tm-price').first().textContent() || '0';
      const price = this.parsePrice(priceText);
      
      const originalPriceText = await page.locator('.tb-rmb-num del, [class*="Price--originPrice"]').first().textContent().catch(() => null);
      const originalPrice = originalPriceText ? this.parsePrice(originalPriceText) : undefined;
      
      const image = await page.locator('.tb-img img, [class*="PicGallery--mainPic"] img').first().getAttribute('src').catch(() => undefined);
      
      return {
        name: name?.trim() || 'Unknown Product',
        price,
        originalPrice,
        image: image || undefined,
        platform: 'taobao'
      };
    } catch (error) {
      console.error('Taobao scrape error:', error);
      return null;
    }
  }

  private async scrapeJD(page: Page): Promise<ProductInfo | null> {
    try {
      const name = await page.locator('.sku-name, [class*="itemName"]').first().textContent();
      const priceText = await page.locator('.price J-p- .p-price span, [class*="priceBox"] .price').first().textContent() || '0';
      const price = this.parsePrice(priceText);
      
      const image = await page.locator('#spec-img, .preview-wrap img').first().getAttribute('src').catch(() => undefined);
      
      return {
        name: name?.trim() || 'Unknown Product',
        price,
        image: image || undefined,
        platform: 'jd'
      };
    } catch (error) {
      console.error('JD scrape error:', error);
      return null;
    }
  }

  private async scrapePDD(page: Page): Promise<ProductInfo | null> {
    try {
      const name = await page.locator('[class*="goods-name"], h1').first().textContent();
      const priceText = await page.locator('[class*="price"]').first().textContent() || '0';
      const price = this.parsePrice(priceText);
      
      return {
        name: name?.trim() || 'Unknown Product',
        price,
        platform: 'pdd'
      };
    } catch (error) {
      console.error('PDD scrape error:', error);
      return null;
    }
  }

  private async scrapeAmazon(page: Page): Promise<ProductInfo | null> {
    try {
      const name = await page.locator('#productTitle, [class*="product-title"]').first().textContent();
      
      const priceText = await page.locator('.a-price .a-offscreen, #priceblock_ourprice, #priceblock_dealprice').first().textContent().catch(() => '0') || '0';
      const price = this.parsePrice(priceText);
      
      const image = await page.locator('#landingImage, #imgBlkFront').first().getAttribute('src').catch(() => undefined);
      
      return {
        name: name?.trim() || 'Unknown Product',
        price,
        image: image || undefined,
        platform: 'amazon'
      };
    } catch (error) {
      console.error('Amazon scrape error:', error);
      return null;
    }
  }

  private async scrapeGeneric(page: Page): Promise<ProductInfo | null> {
    try {
      const name = await page.locator('h1').first().textContent();
      const priceText = await page.locator('[class*="price"], [class*="Price"]').first().textContent().catch(() => '0') || '0';
      const price = this.parsePrice(priceText);
      
      return {
        name: name?.trim() || 'Unknown Product',
        price,
        platform: 'unknown'
      };
    } catch (error) {
      console.error('Generic scrape error:', error);
      return null;
    }
  }

  private parsePrice(text: string): number {
    const cleaned = text.replace(/[^\d.]/g, '');
    const price = parseFloat(cleaned);
    return isNaN(price) ? 0 : price;
  }
}

export const scraper = new PriceScraper();
