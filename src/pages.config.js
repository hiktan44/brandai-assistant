import Analyze from './pages/Analyze';
import BrandDNA from './pages/BrandDNA';
import Brands from './pages/Brands';
import CampaignDetail from './pages/CampaignDetail';
import Campaigns from './pages/Campaigns';
import CreateContent from './pages/CreateContent';
import Gallery from './pages/Gallery';
import Home from './pages/Home';
import ImageEditor from './pages/ImageEditor';
import ContentCalendar from './pages/ContentCalendar';


export const PAGES = {
    "Analyze": Analyze,
    "BrandDNA": BrandDNA,
    "Brands": Brands,
    "CampaignDetail": CampaignDetail,
    "Campaigns": Campaigns,
    "CreateContent": CreateContent,
    "Gallery": Gallery,
    "Home": Home,
    "ImageEditor": ImageEditor,
    "ContentCalendar": ContentCalendar,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};