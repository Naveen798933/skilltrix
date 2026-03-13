/**
 * Calculates rank based on quiz score
 * 0-39: Fail
 * 40-59: Bronze
 * 60-79: Silver
 * 80-94: Gold
 * 95-100: Platinum
 */
function calculateRank(score) {
    if (score < 40) return 'Fail';
    if (score < 60) return 'Bronze';
    if (score < 80) return 'Silver';
    if (score <= 94) return 'Gold';
    return 'Platinum';
}

module.exports = calculateRank;
