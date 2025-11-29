import { GoogleGenAI } from "@google/genai";

// 安全获取 API Key，防止在没有 process 对象的浏览器环境中报错
const getApiKey = () => {
  try {
    // @ts-ignore
    return typeof process !== 'undefined' ? process.env.API_KEY : '';
  } catch (e) {
    return '';
  }
};

const apiKey = getApiKey();
// 如果没有 key，我们暂时初始化一个空实例，调用时会处理错误
const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

export const askBiologyTutor = async (question: string, contextMode: string): Promise<string> => {
  if (!apiKey) {
    return "注意：在网页部署模式下，由于安全原因未配置 API Key，AI 助教暂时无法连接。但跨膜运输的动画模拟功能可以正常使用。";
  }

  try {
    const modelId = 'gemini-2.5-flash';
    
    const prompt = `
      你是一位专业的生物学老师。用户正在使用一个"跨膜运输模拟器"。
      当前选中的模式是: ${contextMode}。
      
      请用简洁、生动、易懂的语言回答学生的问题。
      如果是关于"主动运输"，请强调ATP和载体蛋白的作用。
      如果是"自由扩散"，强调浓度梯度和磷脂双分子层。
      如果是"协助扩散"，强调载体蛋白/通道蛋白且不消耗能量。
      
      用户问题: ${question}
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "抱歉，我现在无法回答这个问题。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 服务暂时不可用，请稍后再试。";
  }
};