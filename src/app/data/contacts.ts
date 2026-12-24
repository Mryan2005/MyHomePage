import {translations} from '../i18n';
import { Contact } from "../interfaces/Contact";

const email = 'chat@mryan2005.top';

export const contactslist: Contact[] = [
    {
        title: translations(`邮箱：${email}`, `電子郵件：${email}`, `Email: ${email}`, `メール：${email}`),
        url: `mailto:${email}`,
        valid: true
    },
    {
        title: 'GitHub: Mryan2005',
        url: 'https://github.com/Mryan2005',
        valid: true
    },
    {
        title: 'ChatGPT: mryan2005',
        url: 'https://chatgpt.com/u/mryan2005',
        valid: true
    },
    {
        title: translations('博客：Mryan2005 的博客', '部落格：Mryan2005 的部落格', 'Blog: Mryan2005’s blog', 'ブログ：Mryan2005 のブログ'),
        url: 'https://blog.mryan2005.top',
        valid: true
    },
    {
        title: 'CSDN: Mryan2005',
        url: 'https://blog.csdn.net/qq_21739599',
        valid: true
    },
    {
        title: translations('Akiacg 论坛：夜桜閑客', 'Akiacg 論壇：夜桜閑客', 'Akiacg Forum: 夜桜閑客', 'Akiacg フォーラム：夜桜閑客'),
        url: 'https://forum.akiacg.com/u/Mryan2005',
        valid: true
    },
    {
        title: 'Gitee: Mryan2005',
        url: 'https://gitee.com/Mryan2005',
        valid: true
    },
    {
        title: 'LeetCode: Mryan2005',
        url: 'https://leetcode.cn/u/Mryan2005/',
        valid: true
    },
    {
        title: 'Lofter: Mryan2005',
        url: 'http://mryan2005.lofter.com/',
        valid: true
    },
    {
        title: translations('蓝桥云课：Mryan2005', '藍橋雲課：Mryan2005', 'Lanqiao: Mryan2005', '藍橋雲課：Mryan2005'),
        url: 'https://www.lanqiao.cn/users/2902680/',
        valid: true
    },
    {
        title: 'X: Mryan2005_1',
        url: 'https://x.com/Mryan2005_1',
        valid: true
    },
    {
        title: 'Bluesky: @mryan2005.top',
        url: 'https://bsky.app/profile/mryan2005.top',
        valid: true
    },
    {
        title: 'ORCID: 0009-0001-1431-9309',
        url: 'https://orcid.org/0009-0001-1431-9309',
        valid: true
    },
    {
        title: 'MCBBS',
        url: 'https://www.mcbbs.co/?198136',
        valid: true
    },
]
