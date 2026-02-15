
import SwissEph from 'swisseph-wasm';
import moment from 'moment-timezone';
import SunCalc from 'suncalc';

class PanchangService {
  constructor() {
    this.sweph = new SwissEph();
    this.initialized = false;
  }

  async init() {
    if (!this.initialized) {
      await this.sweph.initSwissEph();
      this.initialized = true;
      // Set Lahiri Ayanamsa
      this.sweph.set_sid_mode(this.sweph.SE_SIDM_LAHIRI, 0, 0);
    }
  }

  /**
   * Convert date to Julian Day (UT)
   */
  toJulianDay(date) {
    if (!this.initialized) {
      throw new Error('Swiss Ephemeris not initialized. Call init() first.');
    }
    // date is a JS Date object or moment object
    const m = moment(date).utc();
    return this.sweph.julday(
      m.year(),
      m.month() + 1, // month is 0-indexed in moment/JS
      m.date(),
      m.hour() + m.minute() / 60.0 + m.second() / 3600.0,
      this.sweph.SE_GREG_CAL
    );
  }

  /**
   * Calculate planetary position (Sidereal, Lahiri)
   */
  getPlanetPosition(jd, planetId) {
    // Use Moshier Ephemeris to avoid missing file issues in sandbox
    const flags = this.sweph.SEFLG_SIDEREAL | this.sweph.SEFLG_MOSEPH | this.sweph.SEFLG_SPEED;
    const result = this.sweph.calc_ut(jd, planetId, flags);
    return {
      longitude: result[0],
      latitude: result[1],
      distance: result[2],
      speed: result[3]
    };
  }

  /**
   * Calculate Tithi, Nakshatra, Yoga, Karana
   */
  async calculatePanchang(date, lat, lon) {
    await this.init();
    const jd = this.toJulianDay(date);

    // Get Sun and Moon positions
    const sun = this.getPlanetPosition(jd, this.sweph.SE_SUN);
    const moon = this.getPlanetPosition(jd, this.sweph.SE_MOON);

    // Normalize longitudes (0-360)
    const sunLon = sun.longitude;
    const moonLon = moon.longitude;

    // Tithi Calculation
    let diff = moonLon - sunLon;
    if (diff < 0) diff += 360;
    const tithiVal = diff / 12.0;
    const tithiIndex = Math.floor(tithiVal) + 1; // 1-30

    // Nakshatra Calculation
    const nakshatraVal = moonLon / 13.3333333333; // 13 deg 20 min
    const nakshatraIndex = Math.floor(nakshatraVal) + 1; // 1-27
    const nakshatraInfo = this.getNakshatraInfo(nakshatraIndex);

    // Nakshatra Nadi (Derived from Moon Sign)
    // Right Nostril (Pingala): Odd Signs (Aries, Gemini, Leo, Libra, Sagittarius, Aquarius)
    // Left Nostril (Ida): Even Signs (Taurus, Cancer, Virgo, Scorpio, Capricorn, Pisces)
    const moonRashi = Math.floor(moonLon / 30) + 1; // 1-12
    const nakshatraNadi = (moonRashi % 2 !== 0) ? 'Pingala (Right/Sun)' : 'Ida (Left/Moon)';

    // Yoga Calculation
    let sum = moonLon + sunLon;
    if (sum > 360) sum -= 360;
    const yogaVal = sum / 13.3333333333;
    const yogaIndex = Math.floor(yogaVal) + 1; // 1-27

    // Karana Calculation
    const karanaVal = diff / 6.0;
    const karanaIndex = Math.floor(karanaVal) + 1; // 1-60

    // Calculate End Times (Approximation refined by iteration)
    const tithiEndTime = await this.calculateTithiEndTime(jd, tithiIndex);
    const nakshatraEndTime = await this.calculateNakshatraEndTime(jd, nakshatraIndex);

    // Sunrise/Sunset using SunCalc as fallback for reliability
    const times = SunCalc.getTimes(date, lat, lon);
    const sunriseTime = times.sunrise;
    const sunsetTime = times.sunset;

    // Swara Calculation
    const swara = this.calculateSwara(tithiIndex);

    // Hora Calculation (Basic)
    // Hora = 1 hour (approx) starting from sunrise.
    // 1st Hora of day (Sunrise to Sunrise+1h) is ruled by the Lord of the Day.
    // Order: Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars (reverse speed order).
    // This is complex to implement fully but I'll add a placeholder.

    return {
      swara,
      tithi: {
        index: tithiIndex,
        fraction: tithiVal % 1,
        endTime: tithiEndTime
      },
      nakshatra: {
        index: nakshatraIndex,
        name: nakshatraInfo.name,
        element: nakshatraInfo.element,
        nadi: nakshatraNadi,
        fraction: nakshatraVal % 1,
        endTime: nakshatraEndTime
      },
      yoga: {
        index: yogaIndex,
        fraction: yogaVal % 1
      },
      karana: {
        index: karanaIndex,
        fraction: karanaVal % 1
      },
      sunrise: sunriseTime,
      sunset: sunsetTime,
      sun: sun,
      moon: moon,
      ayanamsa: this.sweph.get_ayanamsa_ut(jd)
    };
  }

  julianDateToDate(jd) {
     // JD to Date conversion
     // Use moment or manual
     // JD 0 = -4712 Jan 1 12:00
     // JS Date 0 = 1970 Jan 1 00:00
     // Diff is 2440587.5
     const millis = (jd - 2440587.5) * 86400000;
     return new Date(millis);
  }

  async calculateTithiEndTime(startJd, currentTithiIndex) {
    // Target angle for next Tithi = currentTithiIndex * 12
    // If currentTithiIndex is 30, next is 0 (360)
    let targetAngle = currentTithiIndex * 12.0;
    if (targetAngle >= 360) targetAngle = 0;

    // Iterative search (Newton-Raphson or Binary Search)
    // We'll use a simplified step approach since we know approx speed.
    // Relative speed of Moon - Sun is approx 12.19 deg/day.

    let jd = startJd;
    let step = 0.1; // Initial step (days)

    for (let i = 0; i < 5; i++) {
        const sun = this.getPlanetPosition(jd, this.sweph.SE_SUN);
        const moon = this.getPlanetPosition(jd, this.sweph.SE_MOON);

        let diff = moon.longitude - sun.longitude;
        if (diff < 0) diff += 360;

        // Calculate gap to target
        let gap = targetAngle - diff;

        // Normalize gap to -180 to 180 to allow converging from both sides
        while (gap < -180) gap += 360;
        while (gap > 180) gap -= 360;

        // If gap is very small (converged), break
        if (Math.abs(gap) < 0.00001) break;

        // Relative speed ~ 12.19 deg/day
        const timeToTarget = gap / 12.19;

        jd += timeToTarget;
    }

    return this.julianDateToDate(jd);
  }

  async calculateNakshatraEndTime(startJd, currentNakshatraIndex) {
    // Target angle for next Nakshatra = currentNakshatraIndex * 13.3333
    let targetAngle = currentNakshatraIndex * 13.3333333333;
    if (targetAngle >= 360) targetAngle = 0;

    let jd = startJd;

    for (let i = 0; i < 5; i++) {
        const moon = this.getPlanetPosition(jd, this.sweph.SE_MOON);

        let diff = moon.longitude;

        // Gap to target
        let gap = targetAngle - diff;

        // Normalize gap to -180 to 180
        while (gap < -180) gap += 360;
        while (gap > 180) gap -= 360;

        // If gap is very small (converged), break
        if (Math.abs(gap) < 0.00001) break;

        // Moon speed ~ 13.176 deg/day
        const timeToTarget = gap / 13.176;

        jd += timeToTarget;
    }

    return this.julianDateToDate(jd);
  }

  /**
   * Calculate planetary transitions (Next Rashi entry) for all planets
   */
  async calculatePlanetaryTransitions(startJd) {
    await this.init();
    const planets = [
        { id: this.sweph.SE_SUN, name: 'Sun' },
        { id: this.sweph.SE_MOON, name: 'Moon' },
        { id: this.sweph.SE_MARS, name: 'Mars' },
        { id: this.sweph.SE_MERCURY, name: 'Mercury' },
        { id: this.sweph.SE_JUPITER, name: 'Jupiter' },
        { id: this.sweph.SE_VENUS, name: 'Venus' },
        { id: this.sweph.SE_SATURN, name: 'Saturn' },
        { id: this.sweph.SE_TRUE_NODE, name: 'Rahu' }
        // Ketu is always 180 degrees from Rahu, handled separately if needed or calculated from Rahu
    ];

    const transitions = [];

    for (const p of planets) {
        // Current position
        const pos = this.getPlanetPosition(startJd, p.id);
        const currentRashi = Math.floor(pos.longitude / 30);
        const nextRashiStart = ((currentRashi + 1) % 12) * 30;

        // Use simpler search for transition
        // We look ahead up to 30 days (Moon is fast, Saturn is slow)
        // For outer planets, this might not find anything soon, which is fine.

        // Simplification: We only check if speed > 0. If retrograde, it might go back to prev sign.
        // Let's assume forward motion for "Next Rashi".

        let jd = startJd;
        let found = false;

        // Iterative approach similar to tithi
        for(let i=0; i<5; i++) {
             const currentPos = this.getPlanetPosition(jd, p.id);
             let diff = nextRashiStart - currentPos.longitude;

             // Handling wrap around 360 -> 0
             if (nextRashiStart === 0 && currentPos.longitude > 300) {
                 diff = 360 - currentPos.longitude;
             }

             // If we are very close
             if (Math.abs(diff) < 0.01) {
                 found = true;
                 break;
             }

             if (currentPos.speed <= 0) {
                 // Retrograde logic is complex for "Next Rashi" generic search
                 // We skip complex retro search for this prototype
                 break;
             }

             const timeToTarget = diff / currentPos.speed;
             if (timeToTarget > 365) break; // Too far

             jd += timeToTarget;
        }

        if (found) {
            transitions.push({
                planet: p.name,
                fromRashi: currentRashi,
                toRashi: (currentRashi + 1) % 12,
                time: this.julianDateToDate(jd)
            });
        }
    }
    return transitions;
  }

  getNakshatraInfo(index) {
    const nakshatras = [
      null, // 0 dummy
      { name: 'Ashwini', element: 'Air (Vayu)' },
      { name: 'Bharani', element: 'Fire (Tejas)' },
      { name: 'Krittika', element: 'Fire (Tejas)' },
      { name: 'Rohini', element: 'Earth (Prithvi)' },
      { name: 'Mrigashira', element: 'Air (Vayu)' },
      { name: 'Ardra', element: 'Water (Jala)' },
      { name: 'Punarvasu', element: 'Air (Vayu)' },
      { name: 'Pushya', element: 'Fire (Tejas)' },
      { name: 'Ashlesha', element: 'Water (Jala)' },
      { name: 'Magha', element: 'Fire (Tejas)' },
      { name: 'Purva Phalguni', element: 'Fire (Tejas)' },
      { name: 'Uttara Phalguni', element: 'Air (Vayu)' },
      { name: 'Hasta', element: 'Air (Vayu)' },
      { name: 'Chitra', element: 'Air (Vayu)' },
      { name: 'Swati', element: 'Fire (Tejas)' },
      { name: 'Vishakha', element: 'Air (Vayu)' },
      { name: 'Anuradha', element: 'Earth (Prithvi)' },
      { name: 'Jyeshtha', element: 'Earth (Prithvi)' },
      { name: 'Mula', element: 'Water (Jala)' },
      { name: 'Purvashada', element: 'Water (Jala)' },
      { name: 'Uttarashada', element: 'Earth (Prithvi)' },
      { name: 'Shravana', element: 'Earth (Prithvi)' },
      { name: 'Dhanishta', element: 'Earth (Prithvi)' },
      { name: 'Shatabhisha', element: 'Water (Jala)' },
      { name: 'Purva Bhadrapada', element: 'Fire (Tejas)' },
      { name: 'Uttara Bhadrapada', element: 'Water (Jala)' },
      { name: 'Revati', element: 'Water (Jala)' }
    ];
    return nakshatras[index] || { name: 'Unknown', element: 'Unknown' };
  }

  /**
   * Calculate Swara (Nadi) based on Tithi
   * Shukla Paksha (1-15): Starts Left (Ida), alternates every 3 days.
   * Krishna Paksha (16-30): Starts Right (Pingala), alternates every 3 days.
   */
  calculateSwara(tithiIndex) {
    // 1-15: Shukla (Waxing), 16-30: Krishna (Waning)
    const isShukla = tithiIndex <= 15;
    const pakshaDay = isShukla ? tithiIndex : tithiIndex - 15;

    // Determine 3-day block index (0-4)
    // Day 1-3 -> block 0, 4-6 -> block 1, etc.
    const blockIndex = Math.floor((pakshaDay - 1) / 3);

    let sunriseNadi;
    if (isShukla) {
      // Shukla Table:
      // 1-3: Left (Block 0)
      // 4-6: Right (Block 1)
      // 7-9: Left (Block 2)
      // 10-12: Right (Block 3)
      // 13-15: Left (Block 4)
      if (blockIndex % 2 === 0) {
        sunriseNadi = 'Ida (Left/Moon)';
      } else {
        sunriseNadi = 'Pingala (Right/Sun)';
      }
    } else {
      // Krishna Table:
      // 1-3: Right (Block 0)
      // 4-6: Left (Block 1)
      // 7-9: Right (Block 2)
      // 10-12: Left (Block 3)
      // 13-15: Right (Block 4)
      if (blockIndex % 2 === 0) {
        sunriseNadi = 'Pingala (Right/Sun)';
      } else {
        sunriseNadi = 'Ida (Left/Moon)';
      }
    }

    const sunsetNadi = sunriseNadi === 'Ida (Left/Moon)' ? 'Pingala (Right/Sun)' : 'Ida (Left/Moon)';

    return {
      sunrise: sunriseNadi,
      sunset: sunsetNadi
    };
  }

  /**
   * Get Planetary details including Retrograde status
   */
  async getPlanetaryDetails(date) {
    await this.init();
    const jd = this.toJulianDay(date);

    const planets = [
        { id: this.sweph.SE_SUN, name: 'Sun' },
        { id: this.sweph.SE_MOON, name: 'Moon' },
        { id: this.sweph.SE_MARS, name: 'Mars' },
        { id: this.sweph.SE_MERCURY, name: 'Mercury' },
        { id: this.sweph.SE_JUPITER, name: 'Jupiter' },
        { id: this.sweph.SE_VENUS, name: 'Venus' },
        { id: this.sweph.SE_SATURN, name: 'Saturn' },
        { id: this.sweph.SE_URANUS, name: 'Uranus' },
        { id: this.sweph.SE_NEPTUNE, name: 'Neptune' },
        { id: this.sweph.SE_PLUTO, name: 'Pluto' }
        // Rahu/Ketu require SE_TRUE_NODE or MEAN_NODE
    ];

    const results = planets.map(p => {
        const pos = this.getPlanetPosition(jd, p.id);
        return {
            name: p.name,
            longitude: pos.longitude,
            rashi: Math.floor(pos.longitude / 30),
            isRetrograde: pos.speed < 0,
            speed: pos.speed
        };
    });

    return results;
  }
}

export default new PanchangService();
