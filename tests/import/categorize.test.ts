import { merchantOf, categorize } from '../../src/import/categorize';

test('merchantOf pulls a readable merchant out of bank narrations', () => {
  expect(merchantOf('UPI-SWIGGY-SWIGGY8@YBL-123456789-PAYMENT')).toBe('Swiggy');
  expect(merchantOf('POS 4123XXXX ZEPTO MARKETPLACE BLR')).toBe('Zepto');
  expect(merchantOf('UPI/DR/412345678901/RAMESH KUMAR/SBIN/ramesh@okaxis/UPI')).toBe('Ramesh Kumar');
  expect(merchantOf('UPI-CHAI POINT-PAYTMQR123@PAYTM-1234')).toBe('Chai Point');
  expect(merchantOf('Chai with Riya')).toBe('Chai with Riya'); // things you typed yourself stay as they are
});

test('categorize: common Indian merchants to the starter categories', () => {
  const c = (d: string) => categorize(d);
  expect(c('UPI-SWIGGY-SWIGGY8@YBL')).toMatchObject({ categoryId: 'eating', isBill: false });
  expect(c('ZOMATO ORDER')).toMatchObject({ categoryId: 'eating' });
  expect(c('BLINKIT COMMERCE')).toMatchObject({ categoryId: 'groceries' });
  expect(c('UBER INDIA TRIP')).toMatchObject({ categoryId: 'transport' });
  expect(c('IRCTC RAIL')).toMatchObject({ categoryId: 'transport' });
  expect(c('MYNTRA DESIGNS')).toMatchObject({ categoryId: 'shopping' });
  expect(c('BOOKMYSHOW')).toMatchObject({ categoryId: 'fun' });
  expect(c('APOLLO PHARMACY')).toMatchObject({ categoryId: 'health' });
  expect(c('STARBUCKS COFFEE')).toMatchObject({ categoryId: 'coffee' });
  expect(c('NETFLIX.COM SUBSCRIPTION')).toMatchObject({ categoryId: 'bills', isBill: true });
  expect(c('JIO PREPAID RECHARGE')).toMatchObject({ categoryId: 'bills', isBill: true });
  expect(c('RENT DEC TO LANDLORD')).toMatchObject({ categoryId: 'bills', isBill: true });
  expect(c('ACH D- HDFC LOAN EMI')).toMatchObject({ categoryId: 'bills', isBill: true });
  expect(c('UPI-RAMESH KUMAR-RAMESH@OKAXIS')).toMatchObject({ categoryId: 'other', isBill: false });
});
