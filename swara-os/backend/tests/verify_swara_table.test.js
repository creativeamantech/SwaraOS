
import PanchangService from '../src/services/PanchangService.js';

const LEFT = 'Ida (Left/Moon)';
const RIGHT = 'Pingala (Right/Sun)';

function verifySwaraLogic() {
  const table = [
    // Shukla Paksha
    { tithi: 1, expected: LEFT }, { tithi: 2, expected: LEFT }, { tithi: 3, expected: LEFT },
    { tithi: 4, expected: RIGHT }, { tithi: 5, expected: RIGHT }, { tithi: 6, expected: RIGHT },
    { tithi: 7, expected: LEFT }, { tithi: 8, expected: LEFT }, { tithi: 9, expected: LEFT },
    { tithi: 10, expected: RIGHT }, { tithi: 11, expected: RIGHT }, { tithi: 12, expected: RIGHT },
    { tithi: 13, expected: LEFT }, { tithi: 14, expected: LEFT }, { tithi: 15, expected: LEFT },

    // Krishna Paksha
    { tithi: 16, expected: RIGHT }, { tithi: 17, expected: RIGHT }, { tithi: 18, expected: RIGHT },
    { tithi: 19, expected: LEFT }, { tithi: 20, expected: LEFT }, { tithi: 21, expected: LEFT },
    { tithi: 22, expected: RIGHT }, { tithi: 23, expected: RIGHT }, { tithi: 24, expected: RIGHT },
    { tithi: 25, expected: LEFT }, { tithi: 26, expected: LEFT }, { tithi: 27, expected: LEFT },
    { tithi: 28, expected: RIGHT }, { tithi: 29, expected: RIGHT }, { tithi: 30, expected: RIGHT }
  ];

  let failures = 0;

  console.log('Verifying Swara Logic against Table...');
  table.forEach(({ tithi, expected }) => {
    const result = PanchangService.calculateSwara(tithi);

    if (result.sunrise !== expected) {
      console.error(`FAIL: Tithi ${tithi} Expected ${expected}, Got ${result.sunrise}`);
      failures++;
    }

    // Verify Sunset is opposite
    const expectedSunset = expected === LEFT ? RIGHT : LEFT;
    if (result.sunset !== expectedSunset) {
        console.error(`FAIL: Tithi ${tithi} Sunset Expected ${expectedSunset}, Got ${result.sunset}`);
        failures++;
    }
  });

  if (failures === 0) {
    console.log('SUCCESS: All 30 Tithis verified correctly.');
  } else {
    console.error(`FAILURE: ${failures} tests failed.`);
    process.exit(1);
  }
}

verifySwaraLogic();
