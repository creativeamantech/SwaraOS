
import PanchangService from '../src/services/PanchangService.js';

async function verifyNakshatraNadi() {
  console.log('Verifying Nakshatra Nadi (Moon Sign Nadi)...');

  // We need to use calculatePanchang with dates that put the Moon in known signs.
  // Instead of full calculation, let's mock or unit test the logic if possible.
  // But calculatePanchang is monolithic.
  // Let's rely on `moonLon` to `nadi` logic we just wrote.
  // We can inject a mock date if we knew the ephemeris values, but we don't.

  // Strategy: Calculate for a few dates and check if the result aligns with the moon sign.
  // We will need to inspect the 'moon.longitude' in the result and verify the nadi.

  const testDate = new Date();

  try {
      const result = await PanchangService.calculatePanchang(testDate, 28.6, 77.2);

      const moonLon = result.moon.longitude;
      const rashiIndex = Math.floor(moonLon / 30) + 1;
      const expectedNadi = (rashiIndex % 2 !== 0) ? 'Pingala (Right/Sun)' : 'Ida (Left/Moon)';

      console.log(`Moon Longitude: ${moonLon.toFixed(2)}`);
      console.log(`Moon Rashi Index: ${rashiIndex}`);
      console.log(`Calculated Nadi: ${result.nakshatra.nadi}`);
      console.log(`Expected Nadi: ${expectedNadi}`);

      if (result.nakshatra.nadi === expectedNadi) {
          console.log('PASS: Nadi matches Moon Sign rule.');
      } else {
          console.error('FAIL: Nadi does not match rule.');
          process.exit(1);
      }

  } catch (error) {
      console.error('Error during test:', error);
      process.exit(1);
  }
}

verifyNakshatraNadi();
