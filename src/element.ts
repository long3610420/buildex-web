import Vue from 'vue';
import Button from 'element-ui/lib/button';
import Checkbox from 'element-ui/lib/checkbox';
import Col from 'element-ui/lib/col';
import Dialog from 'element-ui/lib/dialog';
import Divider from 'element-ui/lib/divider';
import Dropdown from 'element-ui/lib/dropdown';
import DropdownItem from 'element-ui/lib/dropdown-item';
import DropdownMenu from 'element-ui/lib/dropdown-menu';
import Empty from 'element-ui/lib/empty';
import Form from 'element-ui/lib/form';
import FormItem from 'element-ui/lib/form-item';
import Image from 'element-ui/lib/image';
import Input from 'element-ui/lib/input';
import InputNumber from 'element-ui/lib/input-number';
import Menu from 'element-ui/lib/menu';
import MenuItem from 'element-ui/lib/menu-item';
import Option from 'element-ui/lib/option';
import Pagination from 'element-ui/lib/pagination';
import Popover from 'element-ui/lib/popover';
import Progress from 'element-ui/lib/progress';
import RadioButton from 'element-ui/lib/radio-button';
import RadioGroup from 'element-ui/lib/radio-group';
import Row from 'element-ui/lib/row';
import Select from 'element-ui/lib/select';
import Slider from 'element-ui/lib/slider';
import Submenu from 'element-ui/lib/submenu';
import Switch from 'element-ui/lib/switch';
import TabPane from 'element-ui/lib/tab-pane';
import Table from 'element-ui/lib/table';
import TableColumn from 'element-ui/lib/table-column';
import Tabs from 'element-ui/lib/tabs';
import Tag from 'element-ui/lib/tag';
import Tooltip from 'element-ui/lib/tooltip';
import InfiniteScroll from 'element-ui/lib/infinite-scroll';
import Loading from 'element-ui/lib/loading';
import Message from 'element-ui/lib/message';
import MessageBox from 'element-ui/lib/message-box';
import Notification from 'element-ui/lib/notification';

// Import individual modules so the full Element UI bundle is never an entry dependency.
const components = [
  Button, Checkbox, Col, Dialog, Divider, Dropdown, DropdownItem,
  DropdownMenu, Empty, Form, FormItem, Image, Input, InputNumber,
  Menu, MenuItem, Option, Pagination, Popover, Progress, RadioButton,
  RadioGroup, Row, Select, Slider, Submenu, Switch, TabPane,
  Table, TableColumn, Tabs, Tag, Tooltip,
];

export function installElementUI() {
  components.forEach(component => Vue.component(component.name, component));
  Vue.component('ElUpload', () => import(/* webpackChunkName: "upload" */ 'element-ui/lib/upload'));
  Vue.component('ElDatePicker', () => import(/* webpackChunkName: "date-picker" */ 'element-ui/lib/date-picker'));
  Vue.use(InfiniteScroll);
  Vue.use(Loading.directive);
  Vue.prototype.$ELEMENT = { size: '', zIndex: 2000 };
  Vue.prototype.$loading = Loading.service;
  Vue.prototype.$msgbox = MessageBox;
  Vue.prototype.$alert = MessageBox.alert;
  Vue.prototype.$confirm = MessageBox.confirm;
  Vue.prototype.$prompt = MessageBox.prompt;
  Vue.prototype.$notify = Notification;
  Vue.prototype.$message = Message;
}
