export interface Stats {
  year:number; timezone:string; userMessages:number; assistantMessages:number;
  conversations:number; userWords:number; assistantWords:number; activeDays:number;
  streak:number; streakStart:string|null; streakEnd:string|null; first:string|null; last:string|null;
  peakHour:number|null; peakCount:number; estimatedHours:number;
  models:[string,number][]; days:[string,number][];
}
export interface WrappedOptions {
  name:string; year:number; duration:number; theme:string; resolution:number;
  customTitle:string; customText:string; demo:boolean;
}
export interface Status { text:string; error:boolean }
export interface VideoSlide { tag:string; value:string|number; title:string; detail:string; weight:number; kind?:string; bg?:string; tone?:number; numberTone?:number; start:number; dur:number }
