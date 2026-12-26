import Clickoutside from './clickoutside'
import i18n from '@/language/index'

function setLinkTargets(el: HTMLElement) {
  el.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link => {
    if (!/^https?:$/.test(link.protocol) || link.hasAttribute('download')) return
    if (/^#(?!\/)/.test(link.getAttribute('href') || '')) return
    link.target = '_blank'
    link.relList.add('noopener')
  })
}

const directives = {
  newTabLinks: {
    inserted: setLinkTargets,
    componentUpdated: setLinkTargets,
  },
  drag: {
    bind: function (el, options) {
      if (!options.value) return
      if (!options.value.isDrag) return
      const odiv = el
      let kView: any = null
      const onMouseDown = (e) => {
        let stop = false,
          target = e.target

        while (!stop && target) {
          stop = !!target.attributes['none-drag']
          target = target.parentElement
        }
        if (stop) return
        // 添加iframe 浮层，解决fox iframe上拖动不顺畅问题
        kView = document.getElementById(options.value.id ? options.value.id : 'tv_chart_container')
        kView.classList.add('iframePointerNone')
        const dragWidth = odiv.offsetWidth
        const dragHeight = odiv.offsetHeight
        const disX = e.clientX - odiv.offsetLeft
        const disY = e.clientY - odiv.offsetTop
        const width =
          document.documentElement.clientWidth - dragWidth ||
          document.body.clientWidth - dragWidth
        const height = document.documentElement.clientHeight - dragHeight
        const dragWidthHalf = dragWidth / 2
        const dragHeightHalf = dragHeight / 2
        const onMouseMove = (e) => {
          let left = e.clientX - disX
          let top = e.clientY - disY
          left = Math.min(Math.max(left, dragWidthHalf), width + dragWidthHalf)
          top = Math.min(
            Math.max(top, dragHeightHalf + 50),
            height + dragHeightHalf
          )
          odiv.style.left = left + 'px'
          odiv.style.top = top + 'px'
          e.stopPropagation()
          e.preventDefault()
        }
        const onMouseUp = () => {
          kView.classList.remove('iframePointerNone')
          document.removeEventListener('mousemove', onMouseMove, true)
          document.removeEventListener('mouseup', onMouseUp, true)
        }
        document.addEventListener('mousemove', onMouseMove, true)
        document.addEventListener('mouseup', onMouseUp, true)
      }
      odiv.addEventListener('mousedown', onMouseDown, true)
    }
  },
  mark: (() => {
    return {
      bind(el, options, vnode) {
        if (!options.value) return
        const index = vnode.context.zIndex - 1
        const dom = document.createElement('div')
        dom.style.zIndex = String(index)
        dom.className = 'mark'
        dom.onclick = function () {
          vnode.context.closed()
        }
        vnode.context.maskDom = dom
        document.body.appendChild(dom)
        document.body.classList.add('lock-scroll')
      },
      unbind(el, options, vnode) {
        const { maskDom: dom } = vnode.context
        if (!dom) return
        dom.onclick = null
        document.body.classList.remove('lock-scroll')
        document.body.removeChild(dom)
      }
    }
  })(),
  clickoutside: Clickoutside,
  select: {
    bind(el) {
      const input = el.querySelector('input');
      input.addEventListener('focus', (e) => {
        e.target.select();
      })
    }
  },
  limit: {
    bind(el, binding, vnode) {
      const input = el.querySelector('input');
      let inputNumber = 0;
      let tip = el.querySelector('.limit-tip')

      input.addEventListener('input', (e) => {
        const min = vnode.child.$attrs['min-limit']
        const max = vnode.child.$attrs['max-limit']
        const unit = vnode.child.$attrs['unit']
        inputNumber = parseFloat(e.target.value);
        if (inputNumber > max || inputNumber < min) {
          if (!tip) {
            tip = document.createElement('div');
            tip.setAttribute("class", "limit-tip Regular");
            el.appendChild(tip)
          }

          if (inputNumber > max) {
            tip.innerText = i18n.t(binding.value.max) + max + unit;
          } else {
            tip.innerText = i18n.t(binding.value.min) + min + unit;
          }
        } else {
          if (tip) {
            el.removeChild(tip)
            tip = null
          }
        }
      })
      input.addEventListener('change', (e) => {
        const inputNumber = parseFloat(e.target.value)
        if (!(inputNumber > vnode.child.max || inputNumber < vnode.child.min) && tip) {
          el.removeChild(tip)
          tip = null
        }
      })
    }
  },
  clear: {
    bind(el, binding, vnode) {
      const input = el.querySelector('input');
      let inputNumber = 0;
      input.addEventListener('focus', (e) => {
        inputNumber = parseFloat(e.target.value);
        e.target.value = ""
      })
      input.addEventListener('blur', (e) => {
        if (e.target.value === "" || e.target.value === null || e.target.value === undefined) {
          e.target.value = inputNumber
        }
      })
    }
  },
  clear1: {
    bind(el, binding, vnode) {
      const input = el.querySelector('input');
      let inputNumber = '';
      input.addEventListener('focus', (e) => {
        let result = parseFloat(e.target.value);
        if (result > 0) {

        } else {
          inputNumber = e.target.value
          e.target.value = ""
        }

      })
      input.addEventListener('blur', (e) => {
        if (e.target.value === "" || e.target.value === null || e.target.value === undefined) {
          e.target.value = inputNumber
        }
      })
    }
  },
  noPlaceholder: {
    bind(el) {
      const input = el.querySelector(':scope>input') || el.querySelector(':scope>.el-input>input');
      let placeholder = '';
      input?.addEventListener('focus', (e) => {
        placeholder = e.target.placeholder
        e.target.placeholder = ''
      })
      input?.addEventListener('blur', (e) => {
        e.target.placeholder = placeholder
      })
    }
  }
}
export default {
  install(Vue) {
    for (const key in directives) {
      Vue.directive(key, directives[key])
    }
  }
}
