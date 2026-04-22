import { loadPrompt } from '../utils/promptLoader';

/**
 * 执行 ReAct 流程的造价审计
 * @param changeOrderContent 变更单内容
 */
export async function runReActAudit(changeOrderContent: string) {
  try {
    // 1. 加载我们写好的 ReAct Prompt 模板
    const promptTemplate = await loadPrompt('change_audit_v2.5_react.md');

    // 2. 把变更单内容填入模板
    const finalPrompt = promptTemplate.replace('{change_order_content}', changeOrderContent);

    // 3. 返回给 AI 使用的完整指令
    return {
      status: 'success',
      prompt: finalPrompt,
      message: 'ReAct 审计模板已加载完成，可以直接调用AI',
    };
  } catch (err) {
    console.error('审计执行失败：', err);
    return {
      status: 'error',
      message: '审计失败',
    };
  }
}