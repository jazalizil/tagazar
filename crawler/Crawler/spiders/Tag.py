from contextlib import contextmanager
from typing import Iterable

import scrapy
import urllib.parse

from scrapy import Request
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError


from Crawler.items import Tag

TIMEOUT = 120e3

js_code = """
    () => {
        value = document.querySelector('span.tracking-wider')
        return value == null
    }
"""

class TagSpider(scrapy.Spider):
    name = "Tag"
    allowed_domains = ["www.patorjk.com"]

    def start_requests(self) -> Iterable[Request]:
        word = "Tag"
        try:
            word = self.word
        except AttributeError:
            self.logger.warning("Set default Tag")
        params = {
            'p': 'testall',
            'f': 'Graffiti',
            't': word
        }
        url = "https://www.patorjk.com/software/taag/" + '#' + urllib.parse.urlencode(params)
        yield scrapy.Request(url, self.parse, meta={
            "playwright": True,
            'headless': True,
            "playwright_include_page": True,
        })

    async def parse(self, response):
        page = response.meta["playwright_page"]
        page.set_default_timeout(TIMEOUT)
        try:
            await page.wait_for_function(js_code)
        except PlaywrightTimeoutError:
            self.logger.warning('Timeout error')
        tags = await page.locator("div.text-xs.inline-block").all_inner_texts()
        await page.close()
        self.logger.info("Done.")
        for tag in tags:
            if len(tag) > 0:
                yield Tag(value=tag, size=len(tag))
