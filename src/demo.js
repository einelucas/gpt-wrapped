// Dados fictícios para demonstrar o produto, sem histórico de pessoas reais.
/** @param {number} year @returns {import("./types").Stats} */
export const demo = year => ({year,timezone:'America/Sao_Paulo',userMessages:2480,assistantMessages:3102,
  conversations:420,userWords:82402,assistantWords:762140,activeDays:218,streak:27,
  streakStart:`${year}-06-03`,streakEnd:`${year}-06-29`,first:`${year}-01-03`,last:`${year}-11-28`,
  peakHour:20,peakCount:290,estimatedHours:104.2,models:[['GPT',3102]],days:[]});
