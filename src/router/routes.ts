import Home from '../views/Home.vue';
// import UsdtContent from '../components/content/usdt/UsdtContent.vue'
import Layout from '@/components/Layout/Layout.vue';

export default [
  {
    path: '/',
    redirect: '/home/1001044',
  },
  {
    path: '/',
    name: '/',
    component: Layout,
    children: [
      {
        //现货交易页
        path: 'spot/:id?',
        name: 'spot',
        component: Home,
        meta: {
          auth: false,
        },
      },
      {
        //USDT合约交易页
        path: 'home/:id?',
        name: 'home',
        component: Home,
        meta: {
          auth: false,
        },
      },
      {
        //期权合约交易页
        path: "predictions/:id?",
        name: 'predictions',
        component: Home,
        meta: {
          auth: false,
        },
      },
      //活动
      {
        path: '/events/:id*',
        name: 'events',
        component: () => import('@/views/Events/index.vue'),
        meta: {
          auth: false,
        },
      },
      //代币
      {
        path: '/token/:id?/:name?',
        name: 'token',
        component: () => import('@/views/Token/index.vue'),
        meta: {
          auth: false,
        },
      },
      {
        path: '/eventsDashboard/:id*',
        name: 'eventDashboard',
        component: () => import('@/views/Events/eventDashboard.vue'),
        meta: {
          auth: false,
        },
      },
      {
        //创新区合约交易页
        path: "innovation/:id?",
        name: 'innovation',
        component: Home,
        meta: {
          auth: false,
        },
      },
      {
        //会员管理USTD合约
        path: "/manage/usdtm/dashboard/:id?",
        name: 'dashboard',
        component: Home,
        meta: {
          auth: true,
          permission: [3],
        },
      },
      {
        //资产
        path: '/assets',
        name: 'assets',
        redirect: '/assets/index',
        component: () => import('@/views/Assets/Index.vue'),
        children: [
          {
            path: '/assets/index',
            name: 'assetsIndex',
            component: () => import('@/views/Assets/Assets.vue'),
            meta: {
              auth: true,
            },
          },
          {
            //充币
            path: '/assets/chargeCurrency',
            name: 'chargeCurrency',
            component: () => import('@/views/Assets/ChargeCurrency.vue'),
            meta: {
              auth: true,
            },
          },
          {
            //提币
            path: '/assets/withdrawCurrency',
            name: 'withdrawCurrency',
            component: () => import('@/views/Assets/WithdrawCurrency.vue'),
            meta: {
              auth: true,
            },
          },
          {
            //资金划转
            path: '/assets/transfer',
            name: 'transfer',
            component: () => import('@/views/Assets/FundTransfer.vue'),
            meta: {
              auth: true,
            },
          },
          {
            //账单明细
            path: '/assets/financial',
            name: 'financial',
            component: () => import('@/views/Assets/FinancialRecords.vue'),
            meta: {
              auth: true,
            },
          },
        ],
        meta: {
          auth: true,
        },
      },
      {
        //管理
        path: '/manage',
        name: 'manage',
        redirect: '/manage/predictions/position',
        component: () => import('@/views/Manage/index.vue'),
        children: [
          {
            path: '/manage/usdtm',
            name: 'manageoperational',
            component: () => import('@/views/Manage/USDTM/index.vue'),
            children: [
              {
                path: '/manage/usdtm/database',
                name: 'usdtmDatabase',
                component: () => import('@/views/Manage/USDTM/Database.vue'),
                meta: {
                  auth: true,
                  permission: [3],
                },
              },
              {
                path: '/manage/usdtm/liquiditysettings',
                name: 'usdtmLiqSettings',
                component: () => import('@/views/Manage/USDTM/LiquiditySettings.vue'),
                meta: {
                  auth: true,
                  permission: [3],
                },
              },
              {
                path: '/manage/usdtm/user',
                name: 'usdtmUser',
                component: () => import('@/views/Manage/USDTM/User.vue'),
                meta: {
                  auth: true,
                  permission: [5],
                },
              },
              {
                path: '/manage/usdtm/userDetails',
                name: 'usdtmUserDetails',
                component: () => import('@/views/Manage/USDTM/UserDetails.vue'),
                meta: {
                  auth: true,
                  permission: [3,5],
                },
              },
            ],
          },
          {
            path: '/manage/predictions',
            name: 'managepredictions',
            component: () => import('@/views/Manage/Predictions/index.vue'),
            children: [
              {
                path: '/manage/predictions/position',
                name: 'predictionsPosition',
                component: () => import('@/views/Manage/Predictions/Position.vue'),
                meta: {
                  auth: true,
                  permission: [3, 5],
                },
              },
              {
                path: '/manage/predictions/database',
                name: 'predictionsDatabase',
                component: () => import('@/views/Manage/Predictions/Database.vue'),
                meta: {
                  auth: true,
                  permission: [3],
                },
              },
              {
                path: '/manage/predictions/history',
                name: 'predictionshistory',
                component: () => import('@/views/Manage/Predictions/History.vue'),
                meta: {
                  auth: true,
                  permission: [3],
                },
              },
              {
                path: "/manage/predictions/setting",
                name: 'predictionsSetting',
                component: () => import('@/views/Manage/Predictions/Setting.vue'),
                meta: {
                  auth: true,
                  permission: [3],
                },
              },
            ],
          },
          {
            path: "/manage/innovation",
            name: 'manageinnovation',
            component: () => import("@/views/Manage/Innovation/index.vue"),
            children: [
              {
                path: "/manage/innovation/position",
                name: 'innovationPosition',
                component: () => import("@/views/Manage/Predictions/Position.vue"),
                meta: {
                  auth: true,
                  permission: [3, 5],
                }
              },
              {
                path: "/manage/innovation/database",
                name: 'innovationDatabase',
                component: () => import("@/views/Manage/Predictions/Database.vue"),
                meta: {
                  auth: true,
                  permission: [3],
                }
              },
              {
                path: "/manage/innovation/history",
                name: 'innovationhistory',
                component: () => import("@/views/Manage/Predictions/History.vue"),
                meta: {
                  auth: true,
                  permission: [3],
                }
              },
              {
                path: "/manage/innovation/setting",
                name: 'innovationSetting',
                component: () => import("@/views/Manage/Predictions/Setting.vue"),
                meta: {
                  auth: true,
                  permission: [3],
                }
              },
            ]
          },
          {
            path: "/manage/agent",
            name: 'manageagent',
            component: () => import("@/views/Manage/Agent/index.vue"),
            meta: {
              auth: true,
              permission: [3, 5],
            }
          },
        ]
      },
      {
        //安全中心
        path: 'securityCenter ',
        name: 'securityCenter',
        redirect: '/security',
        component: () => import('@/views/UserCenter/index.vue'),
        meta: { auth: true },
        children: [
          {
            //身份认证
            path: '/identity',
            name: 'identity',
            component: () => import('@/views/UserCenter/Identity.vue'),
            meta: { auth: true },
          },
          {
            //初级认证
            path: '/primary',
            name: 'primary',
            component: () => import('@/views/UserCenter/PrimaryCertification.vue'),
            meta: { auth: true },
          },
          {
            //高级认证
            path: '/advanced',
            name: 'advanced',
            component: () => import('@/views/UserCenter/AdvancedCertification.vue'),
            meta: { auth: true },
          },
          {
            //安全中心
            path: '/security',
            name: 'security',
            component: () => import('@/views/UserCenter/SecurityCenter.vue'),
            meta: { auth: true },
          },
          {
            // 删除账号
            path: '/deleteAccount',
            name: 'deleteAccount',
            component: () => import('@/views/UserCenter/DeleteAccount/index.vue'),
            meta: { auth: true },
          },
          {
            //修改登录密码
            path: '/modifyLoginPsw',
            name: 'modifyLoginPsw',
            component: () => import('@/views/UserCenter/ModifyLoginPsw.vue'),
            meta: { auth: true },
          },
          {
            //绑定手机号
            path: '/bindingMobile',
            name: 'bindingMobile',
            component: () => import('@/views/UserCenter/BindingMobile.vue'),
            meta: { auth: true },
          },
          {
            //绑定邮箱
            path: '/bindingEmail',
            name: 'bindingEmail',
            component: () => import('@/views/UserCenter/BindingEmail.vue'),
            meta: { auth: true },
          },
          {
            //修改资金密码
            path: '/modifyFundsPsw',
            name: 'modifyFundsPsw',
            component: () => import('@/views/UserCenter/ModifyFundsPsw.vue'),
            meta: { auth: true },
          },
          {
            //绑定谷歌验证
            path: '/bindGoogle',
            name: 'bindGoogle',
            component: () => import('@/views/UserCenter/BindGoogle.vue'),
            meta: { auth: true },
          },
          {
            //绑定邀请码
            path: '/accountRebinding',
            name: 'accountRebinding',
            component: () => import('@/views/UserCenter/AccountRebinding/index.vue'),
            meta: { auth: true },
          },
        ]
      },
      {
        //登录
        path: 'login',
        name: 'login',
        component: () => import('@/views/SignIn/Login.vue'),
        meta: { auth: false },
      },
      {
        //邮箱注册
        path: 'emailRegister',
        name: 'emailRegister',
        component: () => import('@/views/SignIn/EmailRegister.vue'),
        meta: { auth: false },
      },
      {
        //手机号注册
        path: 'mobileRegister',
        name: 'mobileRegister',
        component: () => import('@/views/SignIn/MobileRegister.vue'),
        meta: { auth: false },
      },
      {
        //重置密码
        path: 'resetPsw/:account',
        name: 'resetPsw',
        component: () => import('@/views/SignIn/ResetPsw.vue'),
        meta: { auth: false },
      },
      {
        //忘记密码
        path: 'forgotPsw',
        name: 'forgotPsw',
        component: () => import('@/views/SignIn/ForgotPsw.vue'),
        meta: { auth: false },
      },
    ],
  },
];
