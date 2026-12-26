import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { pictureCredit } from './components/PartDetails';
import { Credits } from './Legal';

describe('picture credits', () => {
  it('keeps what the Open Icecat licence asks for', () => {
    const page = renderToStaticMarkup(<MemoryRouter><Credits /></MemoryRouter>);
    expect(page).toContain('https://icecat.biz');
    expect(page).toMatch(/Database Right data-sheet \d{4} Icecat\. All rights reserved\./);
    expect(page).toContain('https://iceclog.com/open-content-license/');
    expect(page).toContain('without warranty of any kind');
    expect(page).toContain('We changed them');
  });

  it('names the source under each picture', () => {
    expect(pictureCredit({ brand: 'ASUS', image: '/parts/icecat/a.webp' })).toBe('Picture: ASUS, via Open Icecat');
    expect(pictureCredit({ brand: 'ASUS', image: '/parts/maker/a.webp' })).toBe("Picture: ASUS's website");
    expect(pictureCredit({ brand: 'ASUS', image: null })).toBeNull();
  });
});
