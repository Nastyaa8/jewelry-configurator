import axios from 'axios';
import { parseStringPromise } from 'xml2js';
import NodeCache from 'node-cache';

// Кэш хранится 12 часов (43200 секунд)
const rateCache = new NodeCache({ stdTTL: 43200 });

// Коды металлов ЦБ РФ: 1 - Золото, 2 - Серебро, 3 - Платина, 4 - Палладий
const CBR_CODE_MAP = {
  1: 'gold',
  2: 'silver',
  3: 'platinum'
};

export async function getPreciousMetalRates() {
  // 1. Проверяем, есть ли уже цены в кэше
  const cachedRates = rateCache.get('cbr_metal_rates');
  if (cachedRates) {
    return cachedRates;
  }

  try {
    // 2. Формируем дату для запроса к ЦБ (формат DD/MM/YYYY)
    const today = new Date();
    const dateFormatted = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;
    
    // 3. Делаем запрос к открытому API Центробанка
    const url = `https://www.cbr.ru/scripts/xml_metall.asp?date_req1=${dateFormatted}&date_req2=${dateFormatted}`;
    const response = await axios.get(url, { responseType: 'text' });
    
    // 4. Парсим XML в JavaScript-объект
    const parsed = await parseStringPromise(response.data);

    const rates = {};
    if (parsed?.Metall?.Record) {
      for (const rec of parsed.Metall.Record) {
        const metalType = CBR_CODE_MAP[rec.$.Code];
        if (metalType) {
          // Убираем запятую из дробного числа и переводим в Float
          rates[metalType] = parseFloat(rec.Buy[0].replace(',', '.'));
        }
      }
    }

    // Если ЦБ не отдал данные на сегодня, ставим примерные рыночные цены
    if (!rates.gold) rates.gold = 7500.0;
    if (!rates.silver) rates.silver = 88.0;
    if (!rates.platinum) rates.platinum = 2800.0;

    // 5. Сохраняем в кэш и возвращаем
    rateCache.set('cbr_metal_rates', rates);
    return rates;

  } catch (error) {
    console.warn('Ошибка при получении данных от ЦБ РФ. Используем резервные цены.', error.message);
    return { gold: 7500.0, silver: 88.0, platinum: 2800.0 };
  }
}