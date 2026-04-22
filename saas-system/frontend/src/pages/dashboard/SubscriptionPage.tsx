import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/api/client';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Check, Sparkles, Building2, Crown, Loader2, Zap } from 'lucide-react';
import { Modal } from '@/components/ui/modal';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: string;
  features: string[];
  aiQuota: number;
  projectQuota: number;
}

interface UserSubscription {
  id: string;
  planId: string;
  planName: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  aiUsed: number;
  aiQuota: number;
  projectsUsed: number;
  projectsQuota: number;
}

const plans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: '免费版',
    description: '适合个人体验',
    price: 0,
    interval: '永久',
    features: [
      '3个项目',
      '每月50次AI审核',
      '基础报表',
      '邮件支持'
    ],
    aiQuota: 50,
    projectQuota: 3
  },
  {
    id: 'pro',
    name: '专业版',
    description: '适合小型团队',
    price: 299,
    interval: '月',
    features: [
      '20个项目',
      '每月500次AI审核',
      '高级报表与分析',
      '优先技术支持',
      'API访问'
    ],
    aiQuota: 500,
    projectQuota: 20
  },
  {
    id: 'enterprise',
    name: '企业版',
    description: '适合大型企业',
    price: 999,
    interval: '月',
    features: [
      '无限项目',
      '无限AI审核',
      '定制化报表',
      '7×24专属支持',
      '私有化部署选项',
      'SSO单点登录'
    ],
    aiQuota: -1,
    projectQuota: -1
  }
];

export default function SubscriptionPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);

  const { data: subscription, isLoading, refetch } = useQuery({
    queryKey: ['subscription'],
    queryFn: async () => {
      const response = await apiClient.get('/subscriptions/current');
      return response.data.subscription as UserSubscription;
    }
  });

  const upgradeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiClient.post('/subscriptions/upgrade', { planId });
      return response.data;
    },
    onSuccess: () => {
      toast.success('升级成功！');
      setShowUpgradeModal(false);
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || '升级失败');
    }
  });

  const handleUpgrade = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setShowUpgradeModal(true);
  };

  const confirmUpgrade = () => {
    if (selectedPlan) {
      upgradeMutation.mutate(selectedPlan.id);
    }
  };

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'free':
        return <Sparkles className="h-6 w-6" />;
      case 'pro':
        return <Zap className="h-6 w-6" />;
      case 'enterprise':
        return <Building2 className="h-6 w-6" />;
      default:
        return <Crown className="h-6 w-6" />;
    }
  };

  const getPlanColor = (planId: string) => {
    switch (planId) {
      case 'free':
        return 'from-gray-500 to-gray-600';
      case 'pro':
        return 'from-blue-500 to-blue-600';
      case 'enterprise':
        return 'from-amber-500 to-amber-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  const currentPlanId = subscription?.planId || 'free';
  const aiUsagePercent = subscription?.aiQuota > 0 
    ? Math.round((subscription.aiUsed / subscription.aiQuota) * 100) 
    : 0;
  const projectUsagePercent = subscription?.projectsQuota > 0 
    ? Math.round((subscription.projectsUsed / subscription.projectsQuota) * 100) 
    : 0;

  return (
    <div className="space-y-8">
      {/* 当前订阅状态 */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6">订阅管理</h2>
        
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white text-xl">当前套餐</CardTitle>
                <CardDescription className="text-slate-400 mt-1">
                  管理您的订阅和用量
                </CardDescription>
              </div>
              <Badge 
                variant={subscription?.status === 'active' ? 'default' : 'secondary'}
                className={subscription?.status === 'active' ? 'bg-green-500/20 text-green-400' : ''}
              >
                {subscription?.status === 'active' ? '生效中' : '已过期'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getPlanColor(currentPlanId)} flex items-center justify-center`}>
                {getPlanIcon(currentPlanId)}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">
                  {subscription?.planName || '免费版'}
                </h3>
                <p className="text-slate-400">
                  有效期至: {subscription?.currentPeriodEnd 
                    ? new Date(subscription.currentPeriodEnd).toLocaleDateString('zh-CN') 
                    : '永久'}
                </p>
              </div>
            </div>

            {/* 用量统计 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">AI审核用量</span>
                  <span className="text-white">
                    {subscription?.aiUsed || 0} / {subscription?.aiQuota > 0 ? subscription.aiQuota : '无限'}
                  </span>
                </div>
                <Progress value={aiUsagePercent} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">项目用量</span>
                  <span className="text-white">
                    {subscription?.projectsUsed || 0} / {subscription?.projectsQuota > 0 ? subscription.projectsQuota : '无限'}
                  </span>
                </div>
                <Progress value={projectUsagePercent} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 套餐选择 */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4">选择套餐</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card 
              key={plan.id}
              className={`bg-slate-900/50 border-slate-700 relative overflow-hidden ${
                currentPlanId === plan.id ? 'ring-2 ring-amber-500' : ''
              }`}
            >
              {currentPlanId === plan.id && (
                <div className="absolute top-0 right-0 bg-amber-500 text-slate-900 text-xs font-semibold px-3 py-1 rounded-bl-lg">
                  当前套餐
                </div>
              )}
              
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getPlanColor(plan.id)} flex items-center justify-center mb-4`}>
                  {getPlanIcon(plan.id)}
                </div>
                <CardTitle className="text-white">{plan.name}</CardTitle>
                <CardDescription className="text-slate-400">
                  {plan.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">
                    ¥{plan.price}
                  </span>
                  <span className="text-slate-400">/{plan.interval}</span>
                </div>
                
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter>
                <Button
                  className="w-full"
                  variant={currentPlanId === plan.id ? 'outline' : 'default'}
                  disabled={currentPlanId === plan.id || upgradeMutation.isPending}
                  onClick={() => handleUpgrade(plan)}
                >
                  {currentPlanId === plan.id ? '当前套餐' : '升级'}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* 升级确认弹窗 */}
      <Modal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="确认升级"
      >
        <div className="space-y-4">
          <p className="text-slate-300">
            您确定要升级到 <span className="text-amber-400 font-semibold">{selectedPlan?.name}</span> 吗？
          </p>
          
          <div className="bg-slate-800 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">套餐价格</span>
              <span className="text-white font-semibold">¥{selectedPlan?.price}/{selectedPlan?.interval}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">AI审核额度</span>
              <span className="text-white">{selectedPlan?.aiQuota === -1 ? '无限' : selectedPlan?.aiQuota + '次/月'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">项目数量</span>
              <span className="text-white">{selectedPlan?.projectQuota === -1 ? '无限' : selectedPlan?.projectQuota + '个'}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
              onClick={() => setShowUpgradeModal(false)}
            >
              取消
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-900 font-semibold"
              onClick={confirmUpgrade}
              disabled={upgradeMutation.isPending}
            >
              {upgradeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  处理中...
                </>
              ) : (
                '确认升级'
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
