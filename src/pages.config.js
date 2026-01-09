import ABTestDetail from './pages/ABTestDetail';
import ABTesting from './pages/ABTesting';
import AIWriter from './pages/AIWriter';
import BrandAssets from './pages/BrandAssets';
import Brands from './pages/Brands';
import ContentCalendar from './pages/ContentCalendar';
import CreateContent from './pages/CreateContent';
import Gallery from './pages/Gallery';
import MyAccount from './pages/MyAccount';
import ImageEditor from './pages/ImageEditor';
import CampaignDetail from './pages/CampaignDetail';
import Analyze from './pages/Analyze';
import BrandDNA from './pages/BrandDNA';
import Campaigns from './pages/Campaigns';
import Home from './pages/Home';
import __Layout from './Layout.jsx';


export const PAGES = {
    "ABTestDetail": ABTestDetail,
    "ABTesting": ABTesting,
    "AIWriter": AIWriter,
    "BrandAssets": BrandAssets,
    "Brands": Brands,
    "ContentCalendar": ContentCalendar,
    "CreateContent": CreateContent,
    "Gallery": Gallery,
    "MyAccount": MyAccount,
    "ImageEditor": ImageEditor,
    "CampaignDetail": CampaignDetail,
    "Analyze": Analyze,
    "BrandDNA": BrandDNA,
    "Campaigns": Campaigns,
    "Home": Home,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};