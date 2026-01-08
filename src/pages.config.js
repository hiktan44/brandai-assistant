import ABTestDetail from './pages/ABTestDetail';
import ABTesting from './pages/ABTesting';
import Analyze from './pages/Analyze';
import BrandAssets from './pages/BrandAssets';
import BrandDNA from './pages/BrandDNA';
import Brands from './pages/Brands';
import CampaignDetail from './pages/CampaignDetail';
import Campaigns from './pages/Campaigns';
import ContentCalendar from './pages/ContentCalendar';
import CreateContent from './pages/CreateContent';
import Gallery from './pages/Gallery';
import Home from './pages/Home';
import ImageEditor from './pages/ImageEditor';
import MyAccount from './pages/MyAccount';
import AIWriter from './pages/AIWriter';
import __Layout from './Layout.jsx';


export const PAGES = {
    "ABTestDetail": ABTestDetail,
    "ABTesting": ABTesting,
    "Analyze": Analyze,
    "BrandAssets": BrandAssets,
    "BrandDNA": BrandDNA,
    "Brands": Brands,
    "CampaignDetail": CampaignDetail,
    "Campaigns": Campaigns,
    "ContentCalendar": ContentCalendar,
    "CreateContent": CreateContent,
    "Gallery": Gallery,
    "Home": Home,
    "ImageEditor": ImageEditor,
    "MyAccount": MyAccount,
    "AIWriter": AIWriter,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};