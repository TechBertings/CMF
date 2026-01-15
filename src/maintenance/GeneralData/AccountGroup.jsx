import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const AccountGroup = () => {
  const config = {
    tableName: 'AccountGroup',
    title: 'AccountGroup',
    singularTitle: '',
    codePrefix: 'AG',
    codeField: 'AccountGroupCode',
    nameField: 'AccountGroup',
    placeholder: 'Enter AccountGroup'
  };

  return <GeneralDataUtils config={config} />;
};

export default AccountGroup;