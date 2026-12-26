export const LEVEL_KEY = 'trai-cheo-difficulty-v1';

// Mức độ khó: hệ số nhân lên chỉ số quái (foes.js) và tốc độ hồi máu của người chơi.
// hp, atk, speed, coin: nhân chỉ số; wait: nhân thời gian quái nghỉ giữa 2 đòn (nhỏ = đánh dồn); regen: máu hồi mỗi giây
export const LEVELS = {
  easy: { name: 'Dễ', desc: 'Quái yếu, đánh chậm, máu hồi nhanh.', hp: .7, atk: .5, speed: .85, wait: 1.5, coin: .7, regen: 10 },
  normal: { name: 'Thường', desc: 'Cân bằng, hợp lần chơi đầu.', hp: 1, atk: 1, speed: 1, wait: 1, coin: 1, regen: 6 },
  hard: { name: 'Khó', desc: 'Quái trâu, đánh đau, thưởng xu gấp rưỡi.', hp: 1.6, atk: 1.7, speed: 1.15, wait: .7, coin: 1.5, regen: 3 },
};
