import { load } from 'cheerio';

// Read labelled source facts only; generated prose must never become evidence.
export function productCharacteristics(product) {
  const source = product.supplierDescription ?? (product.aiDescription ? '' : product.description) ?? '';
  const $ = load(String(source));
  $('script,style').remove();
  $('br').replaceWith('\n');
  $('p,li,div,tr').append('\n');
  const aliases = new Map([
    ['матеріал', 'Матеріал'], ['материал', 'Матеріал'],
    ['матеріал верху', 'Матеріал верху'], ['материал верха', 'Матеріал верху'],
    ['матеріал підошви', 'Матеріал підошви'], ['материал подошвы', 'Матеріал підошви'],
    ['підошва', 'Підошва'], ['подошва', 'Підошва'],
    ['підкладка', 'Підкладка'], ['подкладка', 'Підкладка'],
    ['матеріал підкладки', 'Матеріал підкладки'], ['материал подкладки', 'Матеріал підкладки'],
    ['сезон', 'Сезон'], ['сезонність', 'Сезон'], ['сезонность', 'Сезон'],
    ['виробник', 'Виробник'], ['производитель', 'Виробник'],
    ['країна виробник', 'Країна виробництва'], ['країна виробництва', 'Країна виробництва'],
    ['стать', 'Стать'], ['пол', 'Стать'], ['колір', 'Колір'], ['цвет', 'Колір'],
  ]);
  const facts = new Map();
  for (const line of $.root().text().split(/[\n\r]+/)) {
    const match = line.trim().match(/^([^:]{2,50})\s*:\s*(.+)$/u);
    if (!match) continue;
    const label = aliases.get(match[1].trim().toLowerCase().replace(/[-–—]/g, ' ').replace(/\s+/g, ' '));
    const value = match[2].replace(/\s+/g, ' ').trim();
    if (label && value && value.length <= 250) facts.set(label, value);
  }
  return [...facts].map(([name, value]) => ({ name, value }));
}
