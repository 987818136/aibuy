import { tool } from "@langchain/core/tools";
import { z } from "zod";
import fs from "fs"


export default tool(
    async ({ personImageUrl, productImageUrl }) => {

        try {
            const prompt = `将第二张商品服装穿到第一张的人物身上，生成一张自然的试穿效果图。要求：
1. 保持人物原有姿态、发型、面部特征不变
2. 服装款式、颜色、图案要与商品图一致
3. 光影效果自然，服装贴合人物身形
4. 背景简洁，突出试穿效果`;


            const response = await fetch(`https://ark.cn-beijing.volces.com/api/v3/images/generations`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer 你的apikey`
                },
                body: JSON.stringify({
                    model: "doubao-seedream-4-5-251128",
                    prompt: prompt,
                    image: [personImageUrl, productImageUrl],
                    size: "2K",
                    sequential_image_generation: "disabled",
                    response_format: "url",
                    stream: false,
                    watermark: false
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                return `试穿图生成失败：${response.status} ${errorText}`;
            }
            const data = await response.json();

            const imageData = data.data?.[0];

            if (!imageData) {
                return "试穿图生成失败：模型未返回有效内容";
            }

            if (imageData.url) {
                return `这是生成的试穿图，请以md格式的图片展示给前端: ${imageData.url}`;
            }

            return "试穿图生成失败：未能从模型响应中解析出图片";
        } catch (error) {
            console.error("试穿图生成失败:", error);
            return `试穿图生成失败：${error.message}`;
        }
    },
    {
        name: "generate_tryon_image",
        description: "根据用户上传的形象照和商品图，生成虚拟试穿效果图。当用户想要看某件衣服穿在身上的效果时调用此工具",
        schema: z.object({
            personImageUrl: z.string().describe("用户的形象照的图片 URL"),
            productImageUrl: z.string().describe("商品服装的图片 URL，必须是公网可访问的地址或本地上传的图片路径")
        })
    }
);
