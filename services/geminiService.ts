
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeClinicData = async (data: any) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `다음은 서울강남플란트치과의 현재 운영 데이터(직원 연차, 수리 내역, 일정)입니다. 
      데이터를 분석하여 관리자에게 도움이 될 3가지 핵심 인사이트를 제공해주세요.
      1. 연차 사용 현황 및 인력 운영 조언
      2. 장비 수리 빈도에 따른 유지보수 전략
      3. 다가오는 일정에 대한 준비 사항
      
      데이터: ${JSON.stringify(data)}`,
      config: {
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 2000 }
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "데이터 분석 중 오류가 발생했습니다. 나중에 다시 시도해주세요.";
  }
};

export const validateSchedule = async (newEvent: any, existingEvents: any[]) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `새로운 일정과 기존 일정을 비교하여 충돌이 있는지 확인해주세요.
      새 일정: ${JSON.stringify(newEvent)}
      기존 일정들: ${JSON.stringify(existingEvents)}
      
      충돌이 있다면 사유를, 없다면 'OK'라고만 답해주세요.`,
      config: {
        responseMimeType: "text/plain"
      }
    });
    return response.text;
  } catch (error) {
    return "OK"; // 에러 시 기본 통과
  }
};
