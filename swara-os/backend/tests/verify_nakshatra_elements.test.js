
import PanchangService from '../src/services/PanchangService.js';

function verifyNakshatraElements() {
  const table = [
    { index: 1, name: 'Ashwini', element: 'Air (Vayu)' },
    { index: 4, name: 'Rohini', element: 'Earth (Prithvi)' },
    { index: 9, name: 'Ashlesha', element: 'Water (Jala)' },
    { index: 10, name: 'Magha', element: 'Fire (Tejas)' },
    { index: 15, name: 'Swati', element: 'Fire (Tejas)' },
    { index: 21, name: 'Uttarashada', element: 'Earth (Prithvi)' },
    { index: 27, name: 'Revati', element: 'Water (Jala)' }
  ];

  console.log('Verifying Nakshatra Elements...');
  let failures = 0;

  table.forEach(({ index, name, element }) => {
    const info = PanchangService.getNakshatraInfo(index);
    if (info.name !== name || info.element !== element) {
      console.error(`FAIL: Index ${index} Expected ${name}/${element}, Got ${info.name}/${info.element}`);
      failures++;
    } else {
      console.log(`PASS: Index ${index} -> ${info.name} (${info.element})`);
    }
  });

  if (failures === 0) {
    console.log('SUCCESS: All checks passed.');
  } else {
    process.exit(1);
  }
}

verifyNakshatraElements();
