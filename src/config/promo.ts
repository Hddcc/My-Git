import wechatQrSrc from '../assets/微信群卖课.png'
import qqQrSrc from '../assets/QQ群卖课.jpg'

export const PROMO = {
  organization: 'No-Banana-Green',
  productName: 'OmniDesk 智能客服',
  logoSrc: '',
  wechatQrSrc,
  qqQrSrc,
  feishuUrl: 'https://my.feishu.cn/wiki/XFG2wXJ8PiB6mUkF6tGcTo7Enug',
  qqGroup: '1138334756',
  xiaohongshu: '程序员羊肉',
  pricing: {
    standard: {
      name: '标准版',
      price: '¥59.9',
      originalPrice: '¥79.9',
      description: '完整三栈源码 + 万字百图文档与部署指南，早鸟特惠至 2027.01.01',
    },
    support: {
      name: '答疑版',
      price: '¥129.9',
      originalPrice: '¥149.9',
      description: '含标准版全部内容，加赠专属答疑、简历精修与面试复盘',
    },
  },
  copy: {
    landingTop: 'No-Banana-Green · 实战项目',
    landingLead: '缺可写进简历的 AI Agent 项目？',
    landingProduct: 'OmniDesk 三栈源码与教程',
    landingAction: '查看 →',
    reportEntry: '实战项目',
    title: 'OmniDesk 智能客服 · 可写进简历的 AI Agent 实战',
    subtitle:
      '由大厂经历程序员按真实企业方案打造，面向实习、校招与考研复试，帮你把能跑通、能讲透的工程项目真正写进简历。',
    benefits: [
      {
        index: '01',
        title: '真实企业级方案，非简单 API 套壳',
        description:
          '覆盖 WebSocket 长连接、混合 RAG 检索重排、多模态解析、工单流转与人工坐席接管，架构与大厂真实业务对齐。',
      },
      {
        index: '02',
        title: '后端与 AI Agent 方向双向适用',
        description:
          '提供 Java / Go / Python 三套完整技术栈源码，兼顾高并发工程基础与前沿 Agent 编排，实习、校招与复试简历均可直接写。',
      },
      {
        index: '03',
        title: '源码、万字文档与简历写法一步到位',
        description:
          '从环境搭建、核心模块实现到简历表达与面试复盘均有万字百图文档配套，拿来就能本地跑通、讲清亮点。',
      },
    ],
    qrTitle: '手机扫码加入咨询群',
    posterEnd: '年度报告到此结束',
    posterBrand: 'No-Banana-Green 出品',
    posterTitle: '想往 GitHub 里多填一个硬核简历项目？',
    posterDescription:
      '看看我们按企业级方案打磨的 OmniDesk 智能客服实战，支持 Java / Go / Python 三栈源码与万字教程。',
  },
} as const
