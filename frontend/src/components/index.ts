// Re-export all components as React.ComponentType<any> to allow flexible prop passing
// during the JS → TS migration. Components can be properly typed individually later.
import _Button from './Shared/formComponents/Button';
import _Checkbox from './Shared/formComponents/Checkbox';
import _Dropdown from './Shared/formComponents/Dropdown';
import _Input from './Shared/formComponents/Input';

import _GridButton from './Shared/Button';
import _EditPanel from './Upload/EditPanel';
import _ValidationPanel from './Upload/ValidationPanel';

import _UploadForm from './Upload/UploadForm';
import _UploadGrid from './Upload/UploadGrid';
import _PromoteGrid from './Promote/PromoteGrid';

import _DmpForm from './Dmp/DmpForm';

import _DmpStatusPanel from './Dmp/DmpStatusPanel';
import _SubmissionsGrid from './Submissions/SubmissionsGrid';

import _Header from './Shared/Header';
import _Message from './Shared/Message';
import _SnackMessage from './Shared/SnackMessage';
import _Announcement from './Shared/Announcement';

const Button = _Button as any;
const Checkbox = _Checkbox as any;
const Dropdown = _Dropdown as any;
const Input = _Input as any;
const GridButton = _GridButton as any;
const EditPanel = _EditPanel as any;
const ValidationPanel = _ValidationPanel as any;
const UploadForm = _UploadForm as any;
const UploadGrid = _UploadGrid as any;
const PromoteGrid = _PromoteGrid as any;
const DmpForm = _DmpForm as any;
const DmpStatusPanel = _DmpStatusPanel as any;
const SubmissionsGrid = _SubmissionsGrid as any;
const Header = _Header as any;
const Message = _Message as any;
const SnackMessage = _SnackMessage as any;
const Announcement = _Announcement as any;

export {
    Button,
    Checkbox,
    Dropdown,
    Header,
    Input,
    Message,
    PromoteGrid,
    SnackMessage,
    UploadForm,
    UploadGrid,
    GridButton,
    EditPanel,
    ValidationPanel,
    DmpForm,
    SubmissionsGrid,
    DmpStatusPanel,
    Announcement,
};
