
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

    // Hora Calculation (Basic)
    // Hora = 1 hour (approx) starting from sunrise.
    // 1st Hora of day (Sunrise to Sunrise+1h) is ruled by the Lord of the Day.
    // Order: Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars (reverse speed order).
    // This is complex to implement fully but I'll add a placeholder.

    return {
      tithi: {
        index: tithiIndex,
        fraction: tithiVal % 1,
        endTime: tithiEndTime
      },
      nakshatra: {
        index: nakshatraIndex,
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

        // Moon speed ~ 13.176 deg/day
        const timeToTarget = gap / 13.176;

        jd += timeToTarget;
    }

    return this.julianDateToDate(jd);
  }
}

export default new PanchangService();
