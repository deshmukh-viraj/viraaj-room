import {h,setupRoot,toolbar,statusbar,visibleProjects,thumbEl} from './projects.kit.js';
import profile from '../lib/profile.js';

export default {
  id:'github', title:'My GitHub', icon:'github', size:[660,510], minSize:[320,300], single:true, resizable:true,
  mount(root,ctx) {
    const bag=setupRoot(root);
    const tools=toolbar([
      {id:'profile',icon:'globe',label:'GitHub profile',action:()=>window.open(profile.github,'_blank','noopener')},
      {id:'projects',icon:'folder',label:'My Projects',action:()=>ctx.openApp('projects')},
      {id:'about',icon:'person',label:'About Me',action:()=>ctx.openApp('about')}
    ]);
    const list=h('div',{class:'gh-files xp-scroll'});
    const status=statusbar([{text:'Loading repositories…',flex:true}]);
    root.append(tools,h('header',{},h('h1',{text:profile.name}),h('p',{text:'@deshmukh-viraj · '+profile.location})),list,status);
    ctx.site.then(site=>{
      const items=visibleProjects(site).filter(p=>p.url.startsWith(profile.github+'/'));
      for(const p of items) list.append(h('a',{href:p.url,target:'_blank',rel:'noopener',title:'View '+p.title+' on GitHub'},
        thumbEl(p,72,48),h('div',{},h('b',{text:p.url.split('/').pop()}),h('p',{text:p.tools || p.category}))));
      status.set(0,items.length+' selected repositories · Click a name to open the source on GitHub.');
    });
    return {unmount(){bag.dispose();}};
  }
};
