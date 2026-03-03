/**
 * Code 缓存管理
 * 缓存 QQ 扫码获取的 code，有效期 1 天
 */

const fs = require('fs');
const path = require('path');

const CACHE_FILE = path.join(__dirname, '..', '.code-cache.json');
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 1天有效期

/**
 * 读取缓存的 code
 * @returns {{ code: string, expireAt: number } | null}
 */
function readCodeCache() {
    try {
        if (!fs.existsSync(CACHE_FILE)) return null;
        const data = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
        if (!data || !data.code || !data.expireAt) return null;
        return data;
    } catch (e) {
        return null;
    }
}

/**
 * 保存 code 到缓存
 * @param {string} code - 登录 code
 * @returns {boolean}
 */
function saveCodeCache(code) {
    try {
        const data = {
            code,
            expireAt: Date.now() + CACHE_TTL_MS,
            savedAt: new Date().toISOString(),
        };
        fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (e) {
        console.warn('[缓存] 保存 code 缓存失败:', e.message);
        return false;
    }
}

/**
 * 清除缓存
 */
function clearCodeCache() {
    try {
        if (fs.existsSync(CACHE_FILE)) {
            fs.unlinkSync(CACHE_FILE);
        }
    } catch (e) {
        // ignore
    }
}

/**
 * 获取有效的缓存 code
 * @returns {string | null} 有效的 code 或 null
 */
function getCachedCode() {
    const cache = readCodeCache();
    if (!cache) return null;

    if (Date.now() >= cache.expireAt) {
        console.log('[缓存] code 已过期，需要重新扫码');
        clearCodeCache();
        return null;
    }

    const remainingMs = cache.expireAt - Date.now();
    const remainingHours = Math.floor(remainingMs / (60 * 60 * 1000));
    const remainingMins = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
    console.log(`[缓存] 发现有效 code 缓存，剩余有效期: ${remainingHours}小时${remainingMins}分钟`);

    return cache.code;
}

module.exports = {
    getCachedCode,
    saveCodeCache,
    clearCodeCache,
};
