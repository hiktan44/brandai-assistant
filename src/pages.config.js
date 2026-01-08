import Analyze from './pages/Analyze';
import BrandDNA from './pages/BrandDNA';
import Brands from './pages/Brands';
import CampaignDetail from './pages/CampaignDetail';
import Campaigns from './pages/Campaigns';
import ContentCalendar from './pages/ContentCalendar';
import CreateContent from './pages/CreateContent';
import Gallery from './pages/Gallery';
import Home from './pages/Home';
import ImageEditor from './pages/ImageEditor';
import BrandAssets from './pages/BrandAssets';
import ABTesting from './pages/ABTesting';
import ABTestDetail from './pages/ABTestDetail';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Analyze": Analyze,
    "BrandDNA": BrandDNA,
    "Brands": Brands,
    "CampaignDetail": CampaignDetail,
    "Campaigns": Campaigns,
    "ContentCalendar": ContentCalendar,
    "CreateContent": CreateContent,
    "Gallery": Gallery,
    "Home": Home,
    "ImageEditor": ImageEditor,
    "BrandAssets": BrandAssets,
    "ABTesting": ABTesting,
    "ABTestDetail": ABTestDetail,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};