import test from 'node:test';
import assert from 'node:assert/strict';
import { productCharacteristics } from '../src/services/catalog/characteristics.js';
import { mapProductToDTO } from '../src/mappers/productMapper.js';

test('DTO exposes source material and season independently of generated description', () => {
  const dto = mapProductToDTO({ _id: '1', supplierDescription: '<p>Матеріал : шкіра , сітка</p><p>Сезонність: Демісезон</p>', description: '<p>SEO description</p>' });
  assert.deepEqual(dto.characteristics, [{ name: 'Матеріал', value: 'шкіра , сітка' }, { name: 'Сезон', value: 'Демісезон' }]);
  assert.equal(dto.description, '<p>SEO description</p>');
});
test('handles legacy source, line breaks, entities and scripts without inventing season', () => {
  assert.deepEqual(productCharacteristics({ description: 'Материал верха: кожа<br>Виробник: В&#39;єтнам<script>Сезон: Зима</script>' }), [{ name: 'Матеріал верху', value: 'кожа' }, { name: 'Виробник', value: "В'єтнам" }]);
  assert.deepEqual(productCharacteristics({ description: 'Матеріал: шкіра', aiDescription: { text: 'Матеріал: шкіра' } }), []);
  assert.deepEqual(productCharacteristics({ supplierDescription: '', description: 'Сезон: Зима' }), []);
  assert.deepEqual(productCharacteristics({ name: 'Winter shoe', description: '<p>Взуття для зими</p>' }), []);
});

import { unavailableStockOperations } from '../src/services/import/easydrop.js';
test('hourly unavailable updates retain documents, descriptions and media', () => {
  assert.deepEqual(unavailableStockOperations([{ _id: 'abc', telegramPhotos: ['photo'], description: 'keep' }]), [
    { updateOne: { filter: { _id: 'abc' }, update: { $set: { 'sizes.$[].quantity': 0 } } } },
  ]);
});
